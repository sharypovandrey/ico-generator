function generateGradientImage(color1, color2, size, cornerRadius) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Создаем градиент
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);

  // Рисуем округленный прямоугольник
  ctx.fillStyle = gradient;
  roundRect(ctx, 0, 0, size, size, cornerRadius);
  ctx.fill();

  return canvas;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
}

async function generateICO(color1, color2, cornerRadius = 8) {
  const sizes = [16, 32, 48, 64, 128, 256];
  const canvases = sizes.map(size => 
    generateGradientImage(color1, color2, size, (cornerRadius * size) / 256)
  );

  // Создаем ICO файл (упрощенная версия - мультиразмерный PNG)
  // Для настоящего ICO нужна более сложная структура, но мы создадим
  // рабочую версию используя PNG данные
  const icoData = await createICOData(canvases);
  return icoData;
}

async function createICOData(canvases) {
  // Создаем простую структуру ICO
  // ICO файл начинается с заголовка
  const icoHeader = new Uint8Array(6);
  
  // Записываем сигнатуру ICO (0, 0, 1, 0)
  icoHeader[0] = 0;
  icoHeader[1] = 0;
  icoHeader[2] = 1;
  icoHeader[3] = 0;
  
  // Количество изображений
  icoHeader[4] = canvases.length & 0xff;
  icoHeader[5] = (canvases.length >> 8) & 0xff;

  let offset = 6 + (canvases.length * 16);
  const entries = [];
  const imageDataArray = [];

  for (let i = 0; i < canvases.length; i++) {
    const canvas = canvases[i];
    const blob = await canvasToBlob(canvas);
    const arrayBuffer = await blob.arrayBuffer();
    const pngData = new Uint8Array(arrayBuffer);

    const entry = new Uint8Array(16);
    const size = canvas.width;
    
    // Ширина (0 = 256)
    entry[0] = size === 256 ? 0 : size;
    entry[1] = size === 256 ? 0 : size;
    
    // Палитра цветов (0 для PNG)
    entry[2] = 0;
    
    // Reserved (1 для курсора, 0 для иконки)
    entry[3] = 0;
    
    // Плоскости цвета (для PNG = 1, little-endian)
    entry[4] = 1;
    entry[5] = 0;
    
    // Бит на пиксель (для PNG = 32, little-endian)
    entry[6] = 32;
    entry[7] = 0;
    
    // Размер данных изображения (4 байта: 8-11, little-endian)
    entry[8] = pngData.length & 0xff;
    entry[9] = (pngData.length >> 8) & 0xff;
    entry[10] = (pngData.length >> 16) & 0xff;
    entry[11] = (pngData.length >> 24) & 0xff;
    
    // Смещение данных изображения (4 байта: 12-15)
    entry[12] = offset & 0xff;
    entry[13] = (offset >> 8) & 0xff;
    entry[14] = (offset >> 16) & 0xff;
    entry[15] = (offset >> 24) & 0xff;

    entries.push(entry);
    imageDataArray.push(pngData);
    
    offset += pngData.length;
  }

  // Объединяем все данные
  const totalSize = 6 + entries.length * 16 + imageDataArray.reduce((sum, data) => sum + data.length, 0);
  const icoData = new Uint8Array(totalSize);
  let pos = 0;

  // Записываем заголовок
  icoData.set(icoHeader, pos);
  pos += icoHeader.length;

  // Записываем записи каталога
  for (const entry of entries) {
    icoData.set(entry.slice(0, 16), pos);
    pos += 16;
  }

  // Записываем данные изображений
  for (const imageData of imageDataArray) {
    icoData.set(imageData, pos);
    pos += imageData.length;
  }

  return icoData;
}

export { generateICO, generateGradientImage };

