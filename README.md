# RentRadar — Telegram Mini App prototype

Первая версия включает React/Vite Mini App, FastAPI backend, демонстрационный каталог и минимального Telegram-бота.

ВАЖНО: записи в `backend/app/data/listings.json` — тестовые данные, не реальные объявления.

## Запуск backend
Требуется Python 3.11+:
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API: http://localhost:8000/docs

## Запуск Mini App
Требуется Node.js 20+:
```bash
cd frontend
npm install
npm run dev
```
Откройте адрес Vite, обычно http://localhost:5173.

## Telegram
Создайте бота через @BotFather. После размещения frontend по HTTPS:
```bash
cd bot
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# заполните BOT_TOKEN и WEBAPP_URL
python main.py
```
Не публикуйте токен.

## Что работает
- Долгосрочная и посуточная аренда
- Текстовый запрос и базовый локальный парсер
- Город, бюджет, комнаты, питомцы
- Карточки, RentScore-прототип, избранное
- API `/api/search`, `/api/listings`, `/health`

## Пока не подключено
Реальные площадки, LLM API, production-проверка Telegram initData, платежи, карта и уведомления.

Перед публичным запуском подключайте только источники с разрешённым способом доступа и использования данных. Проверяйте Telegram initData на сервере; не доверяйте initDataUnsafe.
