FROM python:3.14-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py .
RUN useradd --create-home provisioner
USER provisioner
ENV PYTHONUNBUFFERED=1
CMD ["python", "main.py"]
