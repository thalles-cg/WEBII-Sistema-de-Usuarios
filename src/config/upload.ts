import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
];

const maxFileSizeInBytes = 5 * 1024 * 1024;
const maxImagesPerProduct = 3;

const appRootDir = path.resolve(__dirname, '..', '..');

const uploadRootDir = path.join(
  appRootDir,
  'uploads'
);

const productUploadDir = path.join(
  uploadRootDir,
  'products'
);

const commentUploadDir = path.join(
  uploadRootDir,
  'comments'
);

function sanitizeBaseName(fileName: string) {
  return path
    .parse(fileName)
    .name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function buildFileName(
  file: Express.Multer.File
) {
  const extension =
    path.extname(file.originalname).toLowerCase()
    || '.bin';

  const baseName =
    sanitizeBaseName(file.originalname)
    || 'produto';

  return `${Date.now()}-${baseName}${extension}`;
}

const localStorage = multer.diskStorage({
  destination: (
    _req,
    _file,
    callback
  ) => {
    fs.mkdirSync(productUploadDir, {
      recursive: true
    });

    callback(null, productUploadDir);
  },

  filename: (
    _req,
    file,
    callback
  ) => {
    callback(null, buildFileName(file));
  }
});

const commentStorage = multer.diskStorage({
  destination: (
    _req,
    _file,
    callback
  ) => {
    fs.mkdirSync(commentUploadDir, {
      recursive: true
    });

    callback(null, commentUploadDir);
  },

  filename: (
    _req,
    file,
    callback
  ) => {
    callback(null, buildFileName(file));
  }
});

function imageFileFilter(
  _req: Express.Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback
) {
  if (
    !allowedMimeTypes.includes(file.mimetype)
  ) {
    callback(
      new Error(
        'Envie uma imagem JPG, PNG, WEBP ou GIF.'
      )
    );

    return;
  }

  callback(null, true);
}

export const productImageUpload = multer({
  storage: localStorage,

  fileFilter: imageFileFilter,

  limits: {
    fileSize: maxFileSizeInBytes
  }
});

export function getLocalProductImageUrl(
  file: Express.Multer.File
) {
  if (!file.filename) {
    throw new Error(
      'Arquivo local nao encontrado.'
    );
  }

  return `/uploads/products/${file.filename}`;
}

export function getLocalCommentImageUrl(
  file: Express.Multer.File
) {
  if (!file.filename) {
    throw new Error(
      'Arquivo local nao encontrado.'
    );
  }

  return `/uploads/comments/${file.filename}`;
}

export async function removeLocalProductImage(
  file?: Express.Multer.File
) {
  if (!file?.path) {
    return;
  }

  try {
    await fs.promises.unlink(file.path);

  } catch (error) {

    if (
      (error as NodeJS.ErrnoException).code !== 'ENOENT'
    ) {
      console.error(
        'Erro ao remover imagem local:',
        error
      );
    }
  }
}

export const reviewImageUpload = multer({
  storage: localStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: maxFileSizeInBytes
  }
});

export const commentImageUpload = multer({
  storage: commentStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: maxFileSizeInBytes
  }
});

export { maxImagesPerProduct };