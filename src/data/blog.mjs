export const contributorGuide = {
  slug: 'contributor-guide',
  en: {
    title: 'Contributor guide',
    coverLabels: ['Scientific question', 'Starting materials', 'Evaluation'],
    description: 'Take a scientific question from its first formulation to a task another researcher can run and evaluate.',
  },
  zh: {
    title: '共建指南',
    coverLabels: ['科学问题', '起始材料', '评价与验收'],
    description: '从提出科学问题开始，明确验收证据，制作一份同行可以运行和评审的科研任务包。',
  },
};

export const blogPosts = [contributorGuide];
export const blogHref = post => `/blogs/${post.slug}/`;
