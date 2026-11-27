FROM python:3.12-alpine

WORKDIR /app

COPY . .

# Render inyecta la variable PORT (normalmente 10000).
ENV PORT=10000

EXPOSE 10000

CMD ["sh", "-c", "python server.py"]
