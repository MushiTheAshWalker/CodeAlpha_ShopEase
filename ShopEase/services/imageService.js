// The ONLY file that knows where uploaded images are stored.
// Local folder by default; a Railway storage bucket when S3_BUCKET is set.
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { pipeline } = require('stream/promises');
const express = require('express');
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const config = require('../config/env');
const { bad } = require('../utils/validate');

const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');

// Check the file's real contents, not just its name.
function detectType(buffer) {
  if (buffer.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
  if (buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const useBucket = Boolean(config.bucket.name);
const s3 = useBucket && new S3Client({
  endpoint: config.bucket.endpoint,
  region: config.bucket.region,
  forcePathStyle: config.bucket.forcePathStyle,
  credentials: { accessKeyId: config.bucket.accessKeyId, secretAccessKey: config.bucket.secretAccessKey },
  requestChecksumCalculation: 'WHEN_REQUIRED', // works with S3-compatible services
});

// Only names this file created: folder/name.ext
const KEY = /^(products|categories|banners)\/[\w-]+\.(jpg|png|webp)$/;

// Returns the path to save in the database. It is /uploads/... in both modes,
// so changing storage never means changing the database.
async function save(file, folder) {
  const type = file && detectType(file.buffer);
  if (!type) throw bad('Only JPG, PNG or WEBP images are allowed');
  const key = `${folder}/${folder}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${type}`;

  if (useBucket) {
    await s3.send(new PutObjectCommand({ Bucket: config.bucket.name, Key: key, Body: file.buffer, ContentType: TYPES[type] }));
  } else {
    await fs.mkdir(path.join(UPLOAD_ROOT, folder), { recursive: true });
    await fs.writeFile(path.join(UPLOAD_ROOT, key), file.buffer);
  }
  return `/uploads/${key}`;
}

// Deletes uploaded files only. Sample images in public/images are kept.
async function remove(imagePath) {
  const key = imagePath?.startsWith('/uploads/') ? imagePath.slice('/uploads/'.length) : '';
  if (!KEY.test(key)) return;
  try {
    if (useBucket) await s3.send(new DeleteObjectCommand({ Bucket: config.bucket.name, Key: key }));
    else await fs.unlink(path.join(UPLOAD_ROOT, key));
  } catch (error) {
    console.warn(`Could not delete image ${imagePath}: ${error.message}`);
  }
}

// Serves GET /uploads/... . Railway buckets are private, so the server
// fetches the file and passes it to the visitor.
const serveLocal = express.static(UPLOAD_ROOT);
async function serve(req, res, next) {
  if (!useBucket) return serveLocal(req, res, next);
  const key = req.path.slice(1);
  if (req.method !== 'GET' || !KEY.test(key)) return next();
  try {
    const object = await s3.send(new GetObjectCommand({ Bucket: config.bucket.name, Key: key }));
    res.set({ 'Content-Type': TYPES[key.split('.').pop()], 'Cache-Control': 'public, max-age=86400' });
    await pipeline(object.Body, res);
  } catch (error) {
    if (error.name === 'NoSuchKey') return next();
    next(error);
  }
}

module.exports = { save, remove, serve };
