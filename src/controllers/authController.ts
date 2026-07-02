import { Request, Response, NextFunction } from 'express';
import { Webhook } from 'svix';
import { env } from '../config/env';
import { User } from '../models/userModel';
import { BadRequestError } from '../errors/appError';
import { logger } from '../helpers/logger';
import { sendResponse } from '../helpers/apiResponse';

export class AuthController {
  handleClerkWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    console.log('✅ Clerk webhook reached');
    try {
      const webhookSecret = env.CLERK_WEBHOOK_SECRET;

      const svixId = req.headers['svix-id'] as string;
      const svixTimestamp = req.headers['svix-timestamp'] as string;
      const svixSignature = req.headers['svix-signature'] as string;

      if (!svixId || !svixTimestamp || !svixSignature) {
        throw new BadRequestError('Missing svix headers');
      }

      if (!req.rawBody) {
        throw new BadRequestError('Raw body is required for webhook signature validation');
      }

      const payloadStr = req.rawBody.toString('utf8');
      const wh = new Webhook(webhookSecret);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let evt: any;
      try {
        evt = wh.verify(payloadStr, {
          'svix-id': svixId,
          'svix-timestamp': svixTimestamp,
          'svix-signature': svixSignature,
        });
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        logger.error(`Webhook signature verification failed: ${errMsg}`);
        throw new BadRequestError('Invalid webhook signature');
      }

      const { type, data } = evt;
      logger.info(`Received Clerk webhook event: ${type}`);

      if (type === 'user.created' || type === 'user.updated') {
        const {
          id: clerkId,
          email_addresses,
          first_name,
          last_name,
          image_url,
          public_metadata,
        } = data;

        const email = email_addresses?.[0]?.email_address;
        if (!email) {
          throw new BadRequestError('User email address is missing in Clerk data');
        }

        const fullName = `${first_name || ''} ${last_name || ''}`.trim() || 'Anonymous User';
        const role = public_metadata?.role || 'user';

        const updateData = {
          clerkId,
          email,
          fullName,
          imageUrl: image_url,
          role,
          profile: {
            firstName: first_name || 'User',
            lastName: last_name || 'Name',
          },
        };

        await User.findOneAndUpdate({ clerkId }, updateData, {
          upsert: true,
          new: true,
          runValidators: true,
        });

        logger.info(`Successfully synchronized user: ${clerkId} (${email}) - Role: ${role}`);
      } else if (type === 'user.deleted') {
        const { id: clerkId } = data;
        await User.findOneAndDelete({ clerkId });
        logger.info(`Successfully deleted user: ${clerkId}`);
      }

      sendResponse({
        res,
        statusCode: 200,
        message: 'Webhook processed successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}
