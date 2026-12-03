# Users

#### Default admin
- login: `admin@mail.ru`
- password: `password`

#### Customer 1
- login: `user1@mail.ru`
- password: `password1`

# Как загрузить данные в базу используя MongoDB Compass
1. Через MongoDB Compass подключаемся к базе по адресу:
```
mongodb://root:example@localhost:27018/weblarek?authSource=admin
```
2. Имя пользователя и пароль взять из переменных MONGO_ROOT_USERNAME и MONGO_ROOT_PASSWORD, определены в файле .env в корне проекта
3. Выбираем коллекцию `users`, в ней `ADD DATA` и `Import JSON or CSV file`. Выбираем файл `.dump/weblarek.users.json`
4. Выбираем коллекцию `products`, в ней `ADD DATA` и `Import JSON or CSV file`. Выбираем файл `.dump/weblarek.products.json`
Файлы изображений для продуктов уже находятся в директории backend/src/public/images/

# Как загрузить данные в базу из командной строки
1. Из корня проекта, выполнить команду:
```bash
set -a; . ./.env; set +a
```
Эта команда создаст переменные окружения, определенные в файле .env

2. Загрузить пользователей:
```bash
docker compose exec -T mongo mongoimport --db weblarek --collection users \
  --jsonArray -u "$MONGO_ROOT_USERNAME" -p "$MONGO_ROOT_PASSWORD" \
  --authenticationDatabase admin < .dump/weblarek.users.json
```

3. Загрузить продукты:
```bash
docker compose exec -T mongo mongoimport --db weblarek --collection products \
  --jsonArray -u "$MONGO_ROOT_USERNAME" -p "$MONGO_ROOT_PASSWORD" \
  --authenticationDatabase admin < .dump/weblarek.products.json
```



