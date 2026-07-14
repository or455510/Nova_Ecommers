const jwt = require('jsonwebtoken');
const argon2 = require('argon2');
const env = require('../../config/env');
const prisma = require('../../config/prisma');

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpiresIn });
}

function signRefreshToken(user) {
  return jwt.sign({ sub: user.id }, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn });
}

async function persistRefreshToken(user, refreshToken) {
  const tokenHash = await argon2.hash(refreshToken);
  await prisma.refreshToken.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    }
  });
}

async function isRefreshTokenStored(userId, refreshToken) {
  const tokens = await prisma.refreshToken.findMany({ where: { userId } });
  for (const row of tokens) {
    if (await argon2.verify(row.tokenHash, refreshToken)) return true;
  }
  return false;
}

module.exports = { signAccessToken, signRefreshToken, persistRefreshToken, isRefreshTokenStored };
