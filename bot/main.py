import asyncio, os
from aiogram import Bot, Dispatcher
from aiogram.filters import CommandStart
from aiogram.types import Message, ReplyKeyboardMarkup, KeyboardButton, WebAppInfo
from dotenv import load_dotenv
load_dotenv()
async def main():
    token=os.getenv("BOT_TOKEN"); url=os.getenv("WEBAPP_URL")
    if not token or not url: raise RuntimeError("Заполните BOT_TOKEN и WEBAPP_URL в .env")
    bot=Bot(token); dp=Dispatcher()
    @dp.message(CommandStart())
    async def start(message: Message):
        kb=ReplyKeyboardMarkup(keyboard=[[KeyboardButton(text="Открыть RentRadar",web_app=WebAppInfo(url=url))]],resize_keyboard=True)
        await message.answer("Привет! Это RentRadar — умный поиск жилья. Откройте Mini App и опишите, какую квартиру ищете. Сейчас доступен демонстрационный каталог.",reply_markup=kb)
    await dp.start_polling(bot)
if __name__=="__main__": asyncio.run(main())
