FROM nginx:1.27-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/spa-routes.map /etc/nginx/kep-spa-routes.map
COPY dist/spa-redirects.map /etc/nginx/kep-spa-redirects.map
COPY dist /usr/share/nginx/html

EXPOSE 80

