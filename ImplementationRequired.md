# Backend implementation required

This frontend uses the existing catalogue and booking endpoints where they already exist. The following additions are represented by typed client contracts and local fallback data until the backend is ready.

## 1. Service groups

**Expected endpoint:** `GET /api/catalogue/service-groups/`

Suggested response:
```json
{
  "results": [
    {"slug":"detailing","name":"Detailing service","description":"Services and optional add-ons.","display_order":1,"is_active":true},
    {"slug":"membership","name":"Membership plans","description":"Recurring care plans.","display_order":2,"is_active":true},
    {"slug":"diy","name":"Detail your own vehicle","description":"Guided detailing workflows.","display_order":3,"is_active":true},
    {"slug":"become-a-member","name":"Be an Ash Detailing member","description":"Join the mobile detailing network.","display_order":4,"is_active":true}
  ]
}
```
The client falls back to these groups when the endpoint is unavailable. Detailing currently uses the existing `/catalogue/options/` response.

## 2. Gallery

Implement the `GalleryGroup`, `GalleryItem`, and `GalleryGroupItem` models as described in the project brief.

- Public groups: `GET /api/showcase/gallery/groups/`
- Public items: `GET /api/showcase/gallery/?kind=image|video&group=<slug>`
- Staff CRUD for groups and items; image uploads use multipart and video records use JSON.
- Set item group membership with `PUT /api/showcase/gallery/items/{id}/groups/`.
- Reorder group items with `POST /api/showcase/gallery/groups/{id}/reorder/`.
- Retire content with `is_published=false`; do not hard-delete published history.
- Validate `accepts` when assigning an item to a group. Only YouTube URLs are accepted for video records. Parse the YouTube ID and Shorts flag on save, and expose a youtube-nocookie embed URL.

Suggested public group response:
```json
{"results":[{"id":1,"name":"Exterior details","slug":"exterior","description":"Paintwork and finish.","display_order":1,"accepts":"ALL","image_count":8,"video_count":2}]}
```
Suggested item response:
```json
{"results":[{"id":1,"kind":"IMAGE","title":"Gloss finish","caption":"A finished exterior detail.","alt_text":"Glossy black vehicle","image":"https://cdn.example.com/gallery/1.webp","youtube_url":null,"youtube_id":null,"is_vertical":false,"thumbnail_url":null,"embed_url":null,"created_at":"2026-01-01T00:00:00Z","groups":["exterior"]}]}
```
For videos, return `youtube_url`, parsed `youtube_id`, `is_vertical`, `thumbnail_url`, and `embed_url`; omit image.

## 3. Tools and brands

Implement `Brand`, `Tool`, `ToolMedia`, and `ToolLink` models as described in the project brief.

- Public list: `GET /api/showcase/tools/?brand=<slug>&category=<slug>&featured=true`
- Public detail: `GET /api/showcase/tools/{slug}/`
- Track outbound clicks through `GET /api/showcase/tool-links/{id}/go/`; redirect only to the HTTPS URL stored on that link.
- Staff CRUD for brands, tools, media and links.
- Enforce up to 8 media records per tool; accept images up to 5 MB and GIFs up to 8 MB.
- Store media in object storage (Supabase Storage or R2 via django-storages), not Render's ephemeral disk.
- Return both `our_rating` and the approved customer review average/count.
- Include `is_affiliate` and `is_sponsored` disclosure flags with every outbound link. Review Australian advertising disclosure requirements before launch.

Suggested response:
```json
{"results":[{"id":1,"name":"Dual-action polisher","slug":"dual-action-polisher","brand":{"name":"Example","slug":"example","logo":null,"website":"https://example.com"},"category":"polishing","summary":"Safe, controlled paint correction.","description":"A dual-action machine polisher.","how_we_use_it":"Use with a finishing pad and test spot.","our_rating":4.8,"customer_rating":{"average":4.7,"count":12},"is_featured":true,"media":[],"links":[{"id":1,"platform":"BRAND_SITE","label":"View product","url":"https://example.com/product","is_affiliate":false,"is_sponsored":false}]}]}
```

## 4. Membership plans

**Expected endpoint:** `GET /api/memberships/plans/` (read-only for this frontend phase).

Suggested response:
```json
{"results":[{"id":1,"name":"Essential","slug":"essential","price":29,"currency":"AUD","billing_period":"month","discount_percent":10,"benefits":["10% off eligible details","Priority booking"],"is_active":true,"display_order":1}]}
```
The membership page and post-booking prompt are informational only until plan enrolment, payment, renewals, cancellation, and customer identity are implemented.

## 5. Booking slot selection and membership prompt

The existing booking contract already contains a `slot` field with `MORNING` and `AFTERNOON` values. Ensure the form exposes the selection for one-slot services and submits it unchanged. Full-day services should reserve both slots and should not offer a single-slot choice.

After a successful booking response, the client can show an informational membership invitation. Do not imply that the customer has joined a plan unless a future membership enrolment endpoint confirms it.

## 6. Customers, personal discounts and reviews

Implement the Customer, PersonalDiscount, and ToolReview workflows from the project brief:
- Link/backfill customers from bookings using normalised email, with phone fallback for staff-created bookings.
- Repeat customer means at least two past confirmed bookings.
- Issue unguessable, customer-bound discount codes; validate and increment use atomically during booking creation. Do not identify loyalty discounts by a user-entered email.
- Only show approved reviews. Verify the booking reference and email against an eligible past confirmed booking; enforce one review per customer per tool, throttling and length limits.
- Display only first name plus last initial. Staff can approve, hide and reply.
- Add the nullable customer and personal-discount references to Booking without squashing existing migrations.

## 7. API and deployment notes

- Keep business rules in the services layer and views thin.
- The frontend API base URL is configured with `NEXT_PUBLIC_API_URL`.
- Update the OpenAPI schema after implementing the endpoints above; the uploaded schema could not be parsed during this frontend pass, so the current code was inspected directly to preserve known contracts.
