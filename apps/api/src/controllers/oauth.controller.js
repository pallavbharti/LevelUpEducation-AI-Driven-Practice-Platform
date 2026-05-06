import prisma from "../config/database.js";
import { AppError } from "../middlewares/errorHandler.js";
import {
  generateAccessToken,
  generateRefreshToken,
  parseDuration,
} from "../services/jwt.service.js";
import env from "../config/env.js";
import logger from "../utils/logger.js";

/**
 * GET /api/auth/github
 * Redirect user to GitHub OAuth authorization page.
 */
export const githubAuth = async (req, res) => {
  if (!env.GITHUB_CLIENT_ID) {
    throw new AppError(
      "GitHub OAuth is not configured. Set GITHUB_CLIENT_ID in your .env file.",
      503,
      "OAUTH_NOT_CONFIGURED"
    );
  }

  const redirectUri = `${env.API_URL}/api/auth/github/callback`;
  const scope = "read:user user:email";
  
  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${env.GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}`;

  res.redirect(githubAuthUrl);
};

/**
 * GET /api/auth/github/callback
 * Handle GitHub OAuth callback and create/login user.
 */
export const githubCallback = async (req, res) => {
  const { code } = req.query;

  if (!code) {
    return res.redirect(`${env.FRONTEND_URL}/login?error=oauth_failed`);
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error || !tokenData.access_token) {
      logger.error("GitHub OAuth token exchange failed", { error: tokenData.error });
      return res.redirect(`${env.FRONTEND_URL}/login?error=oauth_failed`);
    }

    // Get user info from GitHub
    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/json",
      },
    });

    const githubUser = await userResponse.json();

    if (!githubUser.id) {
      logger.error("Failed to fetch GitHub user info");
      return res.redirect(`${env.FRONTEND_URL}/login?error=oauth_failed`);
    }

    // Get user's primary email
    const emailResponse = await fetch("https://api.github.com/user/emails", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/json",
      },
    });

    const emails = await emailResponse.json();
    const primaryEmail = emails.find(e => e.primary && e.verified)?.email || githubUser.email;

    if (!primaryEmail) {
      logger.error("No verified email found for GitHub user");
      return res.redirect(`${env.FRONTEND_URL}/login?error=no_email`);
    }

    // Check if user exists with this email
    let user = await prisma.user.findUnique({
      where: { email: primaryEmail },
    });

    if (!user) {
      // Create new user
      user = await prisma.user.create({
        data: {
          email: primaryEmail,
          name: githubUser.name || githubUser.login,
          password: "", // No password for OAuth users
          githubId: String(githubUser.id),
          avatarUrl: githubUser.avatar_url,
        },
      });

      logger.info("New user created via GitHub OAuth", {
        userId: user.id,
        email: user.email,
        githubId: githubUser.id,
      });
    } else if (!user.githubId) {
      // Link GitHub account to existing user
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          githubId: String(githubUser.id),
          avatarUrl: githubUser.avatar_url,
        },
      });

      logger.info("GitHub account linked to existing user", {
        userId: user.id,
        githubId: githubUser.id,
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store refresh token
    const refreshExpiresAt = new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN));
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: refreshExpiresAt,
      },
    });

    logger.info("User logged in via GitHub", { userId: user.id, email: user.email });

    // Redirect to frontend with tokens
    const redirectUrl = `${env.FRONTEND_URL}/auth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`;
    res.redirect(redirectUrl);
  } catch (error) {
    logger.error("GitHub OAuth callback error", {
      error: error.message,
      stack: error.stack,
    });
    res.redirect(`${env.FRONTEND_URL}/login?error=oauth_failed`);
  }
};
