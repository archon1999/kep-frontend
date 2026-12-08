import type { ErrorPageContent, ErrorsRepository } from '../../domain';

export class ErrorsRepositoryImpl implements ErrorsRepository {
  getForbiddenContent(): ErrorPageContent {
    return {
      title: 'errors.forbidden.title',
      description: 'errors.forbidden.description',
      ctaLabel: 'errors.goBack',
      ctaHref: '/',
    };
  }

  getNotFoundContent(): ErrorPageContent {
    return {
      title: 'errors.notFound.title',
      description: 'errors.notFound.description',
      ctaLabel: 'errors.goBack',
      ctaHref: '/',
    };
  }

  getUnexpectedErrorContent(): ErrorPageContent {
    return {
      title: 'errors.unexpected.title',
      description: 'errors.unexpected.description',
      ctaLabel: 'errors.unexpected.reload',
      ctaHref: '/',
    };
  }
}

export const errorsRepository = new ErrorsRepositoryImpl();
