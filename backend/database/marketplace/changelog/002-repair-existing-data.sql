--liquibase formatted sql

--changeset marketplace:002-farm-owners
--comment Farms were matched to their owner by email when the owner's id had changed. Ownership now uses the id only.
UPDATE farms f
SET owner_id = u.id, vendor_id = u.id
FROM users u
WHERE LOWER(u.email) = LOWER(f.vendor_email)
  AND NOT EXISTS (SELECT 1 FROM users o WHERE o.id = f.owner_id OR o.id = f.vendor_id);

UPDATE farms SET owner_id = vendor_id WHERE COALESCE(owner_id, '') = '' AND COALESCE(vendor_id, '') <> '';

--changeset marketplace:002-shops
--comment The shops table must hold every shop listed in a vendor's profile.
INSERT INTO shops (id, vendor_id, shop_name, location, gst_number, image, social_links, lat, lng)
SELECT COALESCE(NULLIF(s->>'id', ''),
                'shop_' || u.id || '_' || regexp_replace(LOWER(COALESCE(s->>'shopName', 'shop')), '[^a-z0-9]+', '_', 'g')),
       u.id,
       COALESCE(NULLIF(s->>'shopName', ''), 'Vendor Shop'),
       COALESCE(s->>'location', ''),
       COALESCE(s->>'gstNumber', ''),
       COALESCE(s->>'image', ''),
       COALESCE(s->'socialLinks', '{}'::jsonb),
       CASE WHEN s->>'lat' ~ '^-?[0-9]{1,3}(\.[0-9]+)?$' THEN (s->>'lat')::float8 END,
       CASE WHEN s->>'lng' ~ '^-?[0-9]{1,3}(\.[0-9]+)?$' THEN (s->>'lng')::float8 END
FROM users u
CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(u.shops) = 'array' THEN u.shops ELSE '[]'::jsonb END) s
WHERE jsonb_typeof(s) = 'object'
ON CONFLICT (id) DO NOTHING;

--changeset marketplace:002-product-owners
--comment Gives products back to their vendor when the vendor's id had changed since they were added.
UPDATE products p
SET vendor_id = s.vendor_id
FROM shops s
JOIN users u ON u.id = s.vendor_id
WHERE LOWER(s.shop_name) = LOWER(p.vendor)
  AND COALESCE(p.vendor_id, '') <> ''
  AND NOT EXISTS (SELECT 1 FROM users o WHERE o.id = p.vendor_id);
