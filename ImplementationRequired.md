# Backend implementation required

This file describes frontend contracts for features absent from the current OpenAPI schema. Existing catalogue and booking endpoints remain authoritative.

## Existing API
- GET /api/catalogue/options/ — service_types, vehicle_types, addons and final/original pricing.
- GET /api/booking/availability/?month=YYYY-MM — taken dates and MORNING/AFTERNOON slots.
- POST /api/booking/ — accept slot for half-day services; full-day services reserve both slots. Validate and reserve atomically.

## Service group filters
GET /api/showcase/service-groups/ returns [{slug,name,description,display_order,is_active,component}], where component is services|membership|diy|workers. Frontend fallback is in lib/showcase.ts.

## Gallery
Models GalleryGroup(name,slug,description,display_order,is_active,accepts=ALL|IMAGES_ONLY|VIDEOS_ONLY), GalleryItem(kind=IMAGE|VIDEO,title,caption,alt_text,is_published,created_at,image OR youtube_url parsed to youtube_id/is_vertical), GalleryGroupItem(group,item,display_order).
- GET /api/showcase/gallery/groups/ returns groups with image_count and video_count.
- GET /api/showcase/gallery/?kind=image|video&group=<slug> returns published ordered items.
- Staff CRUD; image upload multipart, videos JSON; PUT /api/showcase/gallery/items/{id}/groups/ assigns groups; POST /api/showcase/gallery/groups/{id}/reorder/ accepts ordered item IDs.
- Enforce accepts-kind on assignment and DB image/video exclusivity. Only YouTube hosts; return youtube-nocookie embed URL and thumbnail. Retire using is_published=false.

## Tools and brands
Brand(name,slug,logo,website,is_active); Tool(name,slug,brand,category,summary,description,how_we_use_it,our_rating,is_featured,is_sponsored,display_order,is_active); ToolMedia(tool,image_or_gif,alt_text,display_order,max 8); ToolLink(tool,platform,label,url HTTPS,is_affiliate,click_count).
- GET /api/showcase/tools/?brand=&category=&featured=1 and GET /api/showcase/tools/{slug}/.
- Staff CRUD for brands/tools/media/links.
- GET /api/showcase/tool-links/{id}/go/ increments click_count and redirects only to stored HTTPS URL.
- Include affiliate/sponsored disclosure flags and our_rating plus approved customer_rating_average/count.
- Images max 5 MB, GIFs max 8 MB, max 8 media/tool. Use persistent Supabase Storage or R2 via django-storages; Render disk is ephemeral.
- Reviews require matching prior confirmed booking reference/email, configured REVIEW_MIN_PAST_BOOKINGS, one per customer/tool, throttling and moderation. Public display first name + last initial only.

## Memberships
Suggested GET /api/memberships/plans/: [{slug,name,price,currency,billing_interval,discount_percent,included_visits,is_active,features}]. Define payment provider, subscription lifecycle, renewals, cancellation, discount eligibility and member portal before checkout. Current plan prices are illustrative.

## Booking success and slots
After successful booking show a membership invitation and link without implying membership activation. Require slot choice for one-slot services; full-day services reserve both. Backend must lock slot inventory atomically and validate slots_required.

## Customers, personal discounts and reviews
Customer(name,normalised_email,phone,created_at), nullable Booking.customer FK; match lowercase email (phone fallback for staff bookings), backfill historic bookings. Repeat = 2+ confirmed past bookings; GET /api/staff/customers/?repeat=1 returns visit_count and total_spend.
PersonalDiscount(customer,unguessable code,percent,valid_until,max_uses,uses_count,is_active); staff POST /api/staff/customers/{id}/discounts/. Booking accepts discount_code; quote compares without stacking; validate/count atomically in create_booking and store applied code.
Reviews: tool,customer,rating,comment,display_name,status PENDING|APPROVED|HIDDEN,staff_reply; submit with booking reference/email; one per customer/tool; staff moderation. REVIEW_MIN_PAST_BOOKINGS defaults 1 (2 for repeat-only).

## Launch
Clearly disclose affiliate/sponsored links and check Australian advertising requirements. Validate HTTPS destinations. Configure persistent object storage before uploads. Membership pricing and tool examples are dummy content.
