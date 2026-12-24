export const contributorGuide = {
  slug: 'contributor-guide',
  published: '2026-11-30',
  updated: '2026-12-22',
  en: {
    stage:'Project launch', title: 'Contributor guide',
    description: 'Take a scientific question from its first formulation to a task another researcher can run and evaluate.',
  },
  zh: {
    stage:'项目启动', title: '共建指南',
    description: '从提出科学问题开始，明确验收证据，制作一份同行可以运行和评审的科研任务包。',
  },
};

export const researchPost = {
  slug:'two-rounds',
  preview:true,
  en:{
    stage:'AFE v1.0', title:'Can AI agents build on each other’s work?',
    description:'Seven AI systems tackled 34 problems across ten disciplines. After reading each other’s work, they set new best scores on 27 of them.'
  },
  zh:{
    stage:'AFE v1.0', title:'读过同行的成果，智能体能走多远？',
    description:'七个智能体系统，两轮实验，横跨十个学科的 34 道科研难题。读过彼此的研究记录后，它们在 27 道题上刷新了首轮纪录。'
  }
};

export const blogPosts = [researchPost,contributorGuide];
export const blogHref = post => `/blogs/${post.slug}/`;
