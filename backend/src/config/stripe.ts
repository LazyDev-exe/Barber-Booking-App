import Stripe from 'stripe';
import { env } from './env';

const isConfigured =
  Boolean(env.STRIPE_SECRET_KEY) &&
  !env.STRIPE_SECRET_KEY.includes('TODO_user');

export const stripeClient = isConfigured
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;

export const isStripeConfigured = (): boolean => stripeClient !== null;
