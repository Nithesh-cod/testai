-- Demo seed data (requires a valid auth user to exist first)
-- Run this after creating a test user in Supabase Auth

-- Demo project
INSERT INTO public.projects (id, name, description, base_url, platform, tech_stack, status)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Demo E-Commerce App',
  'Testing suite for the main e-commerce platform',
  'https://demo.example.com',
  'web',
  ARRAY['React', 'Node.js', 'PostgreSQL'],
  'active'
) ON CONFLICT DO NOTHING;

-- Demo test cases
INSERT INTO public.test_cases (project_id, title, description, type, priority, framework, steps, ai_confidence, tags)
VALUES
(
  '11111111-1111-1111-1111-111111111111',
  'User Login - Valid Credentials',
  'Verify that a user can log in with valid email and password',
  'functional',
  'critical',
  'playwright',
  '[
    {"action": "navigate", "target": "/login"},
    {"action": "fill", "target": "#email", "value": "user@example.com"},
    {"action": "fill", "target": "#password", "value": "password123"},
    {"action": "click", "target": "#submit-btn"},
    {"action": "assert", "target": ".dashboard", "assertion": "visible"}
  ]'::jsonb,
  0.95,
  ARRAY['auth', 'login', 'critical-path']
),
(
  '11111111-1111-1111-1111-111111111111',
  'Add Item to Cart',
  'Verify that a user can add a product to the shopping cart',
  'functional',
  'high',
  'playwright',
  '[
    {"action": "navigate", "target": "/products/1"},
    {"action": "click", "target": ".add-to-cart-btn"},
    {"action": "assert", "target": ".cart-count", "assertion": "text-equals", "value": "1"}
  ]'::jsonb,
  0.88,
  ARRAY['cart', 'product', 'e-commerce']
),
(
  '11111111-1111-1111-1111-111111111111',
  'Checkout Flow - Complete Purchase',
  'End-to-end test for the checkout flow',
  'e2e',
  'critical',
  'playwright',
  '[
    {"action": "navigate", "target": "/cart"},
    {"action": "click", "target": ".checkout-btn"},
    {"action": "fill", "target": "#card-number", "value": "4242424242424242"},
    {"action": "click", "target": "#place-order-btn"},
    {"action": "assert", "target": ".order-confirmation", "assertion": "visible"}
  ]'::jsonb,
  0.91,
  ARRAY['checkout', 'payment', 'e2e', 'critical-path']
) ON CONFLICT DO NOTHING;
