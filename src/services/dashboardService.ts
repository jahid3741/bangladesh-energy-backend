import { DashboardRepository } from '../repositories/dashboardRepository';

const monthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const formatMonthlyData = (rawList: any[]) => {
  return rawList.map((item) => {
    const year = item._id.year;
    const monthIndex = item._id.month - 1;
    const monthName = monthNames[monthIndex] || 'Unknown';
    return {
      name: `${monthName} ${year}`,
      count: item.count,
    };
  });
};

export class DashboardService {
  private dashboardRepository = new DashboardRepository();

  async getOverviewStats() {
    return this.dashboardRepository.getOverviewCounts();
  }

  async getAdminStats() {
    const [productsByCategory, productsByBrand, reviewsRaw, blogsRaw, aiUsageRaw, userGrowthRaw] =
      await Promise.all([
        this.dashboardRepository.getProductsByCategory(),
        this.dashboardRepository.getProductsByBrand(),
        this.dashboardRepository.getReviewsPerMonth(),
        this.dashboardRepository.getBlogsPerMonth(),
        this.dashboardRepository.getAiUsagePerMonth(),
        this.dashboardRepository.getUserGrowthPerMonth(),
      ]);

    return {
      productsByCategory,
      productsByBrand,
      reviewsPerMonth: formatMonthlyData(reviewsRaw),
      blogsPerMonth: formatMonthlyData(blogsRaw),
      aiUsagePerMonth: formatMonthlyData(aiUsageRaw),
      userGrowthPerMonth: formatMonthlyData(userGrowthRaw),
    };
  }

  async getManagerStats() {
    const [productsByCategory, productsByBrand, reviewsRaw] = await Promise.all([
      this.dashboardRepository.getProductsByCategory(),
      this.dashboardRepository.getProductsByBrand(),
      this.dashboardRepository.getReviewsPerMonth(),
    ]);

    return {
      productsByCategory,
      productsByBrand,
      reviewsPerMonth: formatMonthlyData(reviewsRaw),
    };
  }

  async getUserStats(userId: string) {
    const [personalCounts, reviewsRaw, aiUsageRaw] = await Promise.all([
      this.dashboardRepository.getUserPersonalCounts(userId),
      this.dashboardRepository.getUserReviewsPerMonth(userId),
      this.dashboardRepository.getUserAiUsagePerMonth(userId),
    ]);

    return {
      personalCounts,
      reviewsPerMonth: formatMonthlyData(reviewsRaw),
      aiUsagePerMonth: formatMonthlyData(aiUsageRaw),
    };
  }
}
