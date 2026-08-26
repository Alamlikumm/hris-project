#!/bin/sh
set -e

cd /var/www/html

if [ ! -f vendor/autoload.php ]; then
    composer install --no-interaction --prefer-dist
fi

touch database/database.sqlite

php artisan key:generate --force 2>/dev/null || true
php artisan migrate --force

exec php artisan serve --host=0.0.0.0 --port=8000
