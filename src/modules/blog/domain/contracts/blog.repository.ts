import { ApiBlogListParams } from 'shared/api/orval/generated/endpoints/index.schemas';
import { BlogComment, BlogPost, BlogTopic, BlogUpsertPayload } from '../entities/blog.entity';

export interface PageResult<T> {
  page: number;
  pageSize: number;
  count: number;
  total: number;
  pagesCount?: number;
  data: T[];
}

export interface BlogRepository {
  list: (params?: ApiBlogListParams) => Promise<PageResult<BlogPost>>;
  mine: (params?: Partial<ApiBlogListParams>) => Promise<PageResult<BlogPost>>;
  getById: (id: number | string) => Promise<BlogPost>;
  getAuthors: () => Promise<string[]>;
  getTopics: () => Promise<BlogTopic[]>;
  create: (payload: BlogUpsertPayload) => Promise<BlogPost>;
  update: (id: number | string, payload: BlogUpsertPayload) => Promise<BlogPost>;
  submitForReview: (id: number | string) => Promise<BlogPost>;
  getComments: (id: number | string) => Promise<BlogComment[]>;
  createComment: (id: number | string, body: string, reply?: number) => Promise<void>;
  likePost: (id: number | string) => Promise<number>;
  likeComment: (id: number | string) => Promise<number>;
  deleteComment: (id: number | string) => Promise<void>;
}
