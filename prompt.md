NUTRISMART INDIA – COMPLETE PROJECT DEVELOPMENT & FUNCTIONALITY MASTER PROMPT

1. PROJECT IDENTITY

Project Name: NutriSmart India

Tagline: Making Every Food Choice Count.

Slogan: Eat Smart. Live Healthy. End Malnutrition.

Theme: SDG 2 – Zero Hunger.

Target Country: India (28 States and 8 Union Territories).

Target Users:

- College students.
- Adults.
- Families.
- People interested in affordable healthy eating.
- People who want to understand nutrition and food accessibility.

Project Objective:

Build a professional, fully functional Indian nutrition and food accessibility platform that helps people discover nutritious foods, compare food values, plan affordable meals, monitor nutrition, understand deficiencies, find nearby food resources and learn healthy eating habits.

This must be a real working website, not a static demonstration or UI prototype.

---

2. IMPORTANT DEVELOPMENT RULES

Before making any changes:

1. Inspect the entire existing project.
2. Understand the current HTML, CSS, JavaScript, database and API architecture.
3. Identify which features already work.
4. Identify incomplete features and broken functionality.
5. Reuse existing files and functions wherever possible.
6. Do not create duplicate features.
7. Do not rebuild the project from scratch.
8. Do not migrate to React, Vite or another framework.
9. Preserve the existing Supabase authentication.
10. Preserve the existing Cloudflare Worker and API integrations.
11. Preserve working NutriBot and language functionality.
12. Do not delete existing working code.
13. Do not overwrite existing files unnecessarily.
14. Keep HTML, CSS and JavaScript separated.
15. Use the existing project architecture.

If a feature already works, improve it only when necessary.

Do not make unnecessary changes to working features.

---

3. WEBSITE DESIGN AND USER EXPERIENCE

Create a professional, modern and trustworthy nutrition platform.

Design system

Primary green: #16833B

Dark green: #075B2A

Light green: #EEF9F0

Background: #F7FDF8

Accent: #F0B429

Typography:

- Poppins.
- Noto Sans Tamil for Tamil support.

Design requirements

- Professional green-and-white design.
- Responsive mobile-first interface.
- Clean navigation.
- Professional cards and dashboards.
- Consistent buttons, forms and typography.
- Proper spacing and readable text.
- Light and dark mode.
- Loading indicators.
- Empty states.
- Error messages.
- Success notifications.
- Accessible controls.

Do not create a generic AI-generated template design.

Navigation

Use separate pages for major features.

Suggested navigation:

Home | Explore Foods | Compare | Meal Planner | Food Diary | Seasonal Foods | Location | Nutrition Tools | NutriBot | Login/Profile

Do not place every feature as a long section on the homepage.

Each navigation item must open the correct page.

---

4. MULTILINGUAL SYSTEM

Support the languages configured in the existing project.

The default language should be English.

The language selector must support the configured languages, including Tamil, Hindi, Telugu and Malayalam.

If Kannada, Bengali and Marathi are already configured, preserve them.

How it should work

When a user selects Tamil:

- Navigation changes to Tamil.
- Page headings change to Tamil.
- Buttons change to Tamil.
- Form labels change to Tamil.
- Error messages change to Tamil.
- Food information changes to Tamil where translations exist.
- Nutrition guidance changes to Tamil where translations exist.

Apply the same behaviour to every supported language.

Do not translate only the navigation menu.

Save the language preference for future visits.

Never display broken translation keys or undefined values.

---

5. USER AUTHENTICATION AND PROFILE

Use the existing Supabase authentication system.

Features

- User registration.
- Login.
- Logout.
- Forgot password.
- Password reset.
- User profile.
- Profile editing.
- Account session management.
- Protected personal pages.

Profile information

Allow users to provide:

- Display name.
- Age.
- Gender, if needed for a selected calculation.
- State.
- District.
- City.
- Food preference.
- Dietary preference.
- Activity level.

Collect only information necessary for the selected feature.

How it should work

1. User registers.
2. User logs in.
3. User can access personal features.
4. User can save favourites.
5. User can save meal plans.
6. User can maintain a food diary.
7. User can view their own progress.
8. User can edit their profile.

Security

- Use Supabase Row Level Security.
- Users must access only their own personal records.
- Never expose secret API keys.
- Validate user input.
- Never store passwords manually.
- Protect private user information.

---

6. INDIAN FOOD EXPLORER

Create a searchable Indian food nutrition database.

Target: At least 60 Indian food entries, if reliable data is available.

Food categories

- Cereals and millets.
- Pulses and legumes.
- Vegetables.
- Fruits.
- Dairy products.
- Nuts and seeds.
- Meat and fish.
- Traditional Indian foods.
- Common cooked meals.

Every food entry should contain

- Food name.
- Regional or common name.
- Food category.
- Food image, where available.
- Serving size.
- Calories.
- Protein.
- Carbohydrates.
- Total fat.
- Fibre.
- Relevant vitamins.
- Relevant minerals.
- Food source.
- Data availability status.

How it should work

1. User opens Explore Foods.
2. User searches for a food.
3. User selects a category.
4. Matching foods appear as cards.
5. User opens a food.
6. Detailed nutrition information appears.
7. User can change the serving quantity.
8. Nutrition values update proportionally only when the underlying data supports that calculation.
9. User can add the food to favourites.
10. User can add the food to their food diary.

Nutrition data rules

Use:

- ICMR-NIN Indian Food Composition Tables 2017 as a primary reference.
- Dietary Guidelines for Indians 2024 for dietary guidance.
- USDA FoodData Central as a secondary source, clearly labelled.

Never invent nutrition values.

Never display missing data as zero.

Display "Data unavailable" when reliable information is missing.

Clearly distinguish raw, cooked and prepared foods.

---

7. FOOD COMPARISON

Allow users to compare two or more foods.

How it should work

1. User selects the first food.
2. User selects the second food.
3. User selects a common serving size.
4. Website displays a side-by-side comparison.

Comparison values

- Calories.
- Protein.
- Carbohydrates.
- Fat.
- Fibre.
- Vitamins.
- Minerals.
- Cost, only when verified price data is available.

Additional functionality

- Highlight differences.
- Explain nutritional strengths.
- Show missing data clearly.
- Provide a simple comparison summary.
- Allow users to compare traditional Indian foods.

Do not declare a food universally healthier based on one nutrient.

---

8. AI BUDGET MEAL GENERATOR

Create an affordable Indian meal planning system.

User inputs

- Daily or weekly food budget.
- Number of people.
- State or region.
- Food preference.
- Dietary restrictions.
- Available ingredients.
- Preferred meal type.

How it should work

1. User enters their budget.
2. User selects their food preferences.
3. User submits the form.
4. System generates a meal plan using available verified food information.
5. Display breakfast, lunch, evening snack and dinner.
6. Show ingredients and quantities.
7. Show preparation instructions.
8. Show estimated cost only when reliable price data exists.
9. Show nutritional information only when supported by verified data.
10. Allow users to regenerate or save the plan.

Weekly planner

Allow users to generate a seven-day meal plan.

Avoid repeating the same meals unnecessarily.

Use affordable and locally available Indian foods.

Important

AI must not invent nutrient values or food prices.

If price information is unavailable, display "Price data unavailable".

Do not claim a meal plan is medically suitable for a disease.

---

9. FOOD DIARY AND NUTRITION PROGRESS

Create a personal food tracking feature.

How it should work

1. User opens Food Diary.
2. User selects a date.
3. User adds breakfast.
4. User adds lunch.
5. User adds snacks.
6. User adds dinner.
7. User selects foods and serving quantities.
8. System calculates available nutrition using verified food database values.
9. User views their daily summary.
10. User can view previous days.

Dashboard

Display:

- Foods consumed.
- Available calorie information.
- Protein.
- Carbohydrates.
- Fat.
- Fibre.
- Nutrient trends.
- Daily and weekly history.

Additional features

- Edit food entries.
- Delete food entries.
- Save daily records.
- Weekly progress.
- Personal history.

Do not treat estimated or incomplete values as exact measurements.

---

10. SEASONAL AND REGIONAL FOOD EXPLORER

Create an India-wide seasonal food discovery feature.

Categories

- Summer foods.
- Monsoon foods.
- Winter foods.
- Year-round foods.
- State-specific foods.
- Regional traditional foods.

How it should work

1. User selects a state.
2. User selects a season or month.
3. Website displays relevant seasonal foods.
4. User opens a food.
5. Website explains its regional relevance and available nutritional information.
6. User can add it to favourites.

Include regional Indian foods from different states.

Do not claim that a food is currently in season without a reliable basis.

---

11. SMART FOOD SUBSTITUTION

Help users discover alternative foods.

How it should work

1. User selects a food.
2. User chooses a reason for substitution.
3. System suggests alternatives based on verified food information.

Substitution reasons

- Affordable alternative.
- Higher protein.
- More fibre.
- Local availability.
- Vegetarian alternative.
- Seasonal alternative.
- Dietary preference.

Results

Show:

- Original food.
- Suggested replacement.
- Nutritional comparison.
- Cost comparison, if verified.
- Portion guidance.
- Explanation of the difference.

Do not claim two foods are nutritionally identical when they are not.

---

12. NUTRIENT GAP ANALYSIS

Create a tool to help users understand possible gaps in their recorded diet.

How it should work

1. User enters their age and relevant profile information.
2. User records their food intake.
3. System calculates available nutrient intake from verified food data.
4. System compares it with an appropriate reference when available.
5. System displays nutrients that may be below the reference.
6. System suggests food sources that contain those nutrients.

Results

- Nutrient name.
- Recorded intake.
- Reference value.
- Difference.
- Food sources.
- Data completeness.

Clearly explain that this is an educational estimate based on recorded food intake, not a medical diagnosis.

Never recommend supplements or medication doses.

---

13. NUTRITION TOOLS

Create a separate Nutrition Tools page.

A. Daily Nutrition Needs

Allow users to enter relevant profile information.

Display suitable reference-based nutrition guidance where data is available.

Clearly show assumptions and reference sources.

B. Nutrient Calculator

Allow users to select foods and serving quantities.

Calculate available nutrient totals from the food database.

C. Portion Calculator

Allow users to change food serving quantities and view supported proportional nutrition calculations.

All calculators must validate inputs.

Never invent missing reference values.

---

14. COMPULSORY FEATURE – LOCATION AND FOOD ACCESSIBILITY

Location is a mandatory core feature of NutriSmart India.

Do not remove or hide this feature.

The purpose is to help users find nearby food sources, government food access facilities, healthcare and essential services.

A. Location input

Allow:

- State selection.
- Searchable district text input.
- City, town or village.
- PIN code.
- Optional GPS location permission.

Manual location entry must work without GPS.

Support all Indian states and Union Territories.

Do not depend on a fixed district dropdown that has missing options.

B. Four major categories

1. Food Access

- Vegetable markets.
- Fruit markets.
- Grocery shops.
- Supermarkets.
- Local food stores.
- Farmers' markets, where listed.

2. Government Food Access

- PDS ration shops.
- Fair Price Shops.
- Anganwadi centres.
- Public food distribution facilities.

3. Nutrition and Healthcare

- Hospitals.
- Primary Health Centres.
- Community Health Centres.
- Clinics.
- Pharmacies.
- Nutrition-related public services where mapped.

4. Healthy Lifestyle and Essential Services

- Gyms.
- Yoga centres.
- Parks.
- Walking facilities.
- Drinking water facilities.
- Schools and colleges.
- Banks and ATMs.
- Public transport facilities.

C. How it should work

1. User enters a location.
2. User selects a category.
3. User clicks Search.
4. Website finds the location.
5. Website searches for relevant nearby services.
6. Results appear as cards.
7. User can filter results.
8. User can open directions in Google Maps.

D. Place cards

Display available information:

- Place name.
- Category.
- Address.
- Public phone number.
- Opening hours.
- Rating, if available.
- Distance, if reliably calculated.
- Call button.
- Directions button.

Do not invent missing phone numbers, addresses, ratings or opening hours.

E. API integration

Use Google Places API (New) through the existing Cloudflare Worker.

Requirements:

- Keep API keys on the server.
- Do not expose private credentials in frontend JavaScript.
- Use appropriate API field masks.
- Configure API restrictions and billing limits.
- Reuse the existing Worker.
- Do not break NutriBot endpoints.

F. Fallback

If Places API is unavailable:

- Show a clear error message.
- Provide Google Maps search links using the user's entered location and selected category.
- Clearly label these as external Google Maps searches.
- Do not show fake nearby business cards.

G. Location testing

Test:

- Pollachi.
- Coimbatore.
- Chennai.
- At least one location in another Indian state.
- Manual location entry.
- GPS permission.
- All four categories.
- Directions.
- API failure handling.

Do not mark this feature complete until tested.

---

15. NUTRIBOT – AI NUTRITION ASSISTANT

Create a functional AI nutrition assistant.

Use the existing Cloudflare Worker and configured AI provider.

What NutriBot should do

- Answer general nutrition questions.
- Explain nutrients.
- Explain Indian food nutrition.
- Suggest affordable food choices.
- Explain food comparisons.
- Help users understand meal plans.
- Explain seasonal foods.
- Explain nutrition education topics.
- Support configured languages.

How it should work

1. User opens NutriBot.
2. User types a question.
3. Frontend sends the question to the existing Worker.
4. Worker securely communicates with the configured AI service.
5. The assistant responds.
6. Relevant verified database information can be included in the answer.

Critical rules

- Never invent nutrition facts.
- Never invent food prices.
- Never invent citations.
- Never claim to retrieve information that was not retrieved.
- If verified information is unavailable, say so.
- Do not diagnose diseases.
- Do not prescribe medicines or supplement doses.
- Encourage professional advice for medical concerns.

Provide clear loading and error states.

---

16. NOTIFICATIONS AND USER REMINDERS

If notifications are already configured, preserve and complete them.

Possible reminders:

- Meal logging reminder.
- Water reminder.
- Saved meal plan reminder.
- General nutrition education reminder.

Ask for notification permission before sending browser notifications.

Do not send notifications without user permission.

Provide notification settings to enable or disable reminders.

Do not claim reminders work unless they are actually implemented and tested.

---

17. DATABASE AND BACKEND

Use the existing Supabase project.

Preserve existing database tables and data.

Inspect the schema before making changes.

Store appropriate information

- User profiles.
- Food favourites.
- Food diary entries.
- Saved meal plans.
- User preferences.
- Notification preferences.

Use Row Level Security for personal records.

Only create or alter database tables when necessary.

Provide SQL migration scripts for any required schema changes.

Do not delete existing data.

Do not expose service-role keys in frontend code.

Use the existing Cloudflare Worker for private API operations.

---

18. SECURITY, PRIVACY AND DATA QUALITY

Implement:

- Input validation.
- Error handling.
- Secure API communication.
- Supabase RLS.
- Protected user records.
- Server-side secrets.
- Safe handling of user data.
- Clear permission requests.

Do not store unnecessary personal information.

Do not expose private API credentials.

Nutrition values, food prices, location details and government scheme information must come from identifiable reliable sources.

If data is unavailable, explicitly display that it is unavailable.

---

19. FINAL TESTING AND QUALITY AUDIT

Test every major feature.

Navigation

- Every menu link opens the correct page.
- No broken links.
- No missing pages.

Food Explorer

- Search.
- Category filters.
- Food details.
- Serving quantity.
- Favourites.

Comparison

- Food selection.
- Nutrient comparison.
- Missing data handling.

Meal Generator

- Budget input.
- Preferences.
- Meal generation.
- Saving plans.

Food Diary

- Add.
- Edit.
- Delete.
- Date selection.
- History.

Seasonal Explorer

- State selection.
- Season selection.
- Food details.

Nutrition Tools

- Nutrient calculator.
- Input validation.

Location

- Manual search.
- GPS.
- Category filters.
- Google Maps fallback.
- Directions.

NutriBot

- Send questions.
- Receive answers.
- Error handling.
- Language support.
- Verified data behaviour.

Authentication

- Registration.
- Login.
- Logout.
- Session persistence.
- Protected user data.

Mobile

- Navigation.
- Cards.
- Forms.
- Buttons.
- Text readability.

Final checks

- Browser console errors.
- Missing CSS files.
- Missing JavaScript files.
- Broken API requests.
- Database errors.
- Duplicate event listeners.
- Responsive layout problems.

---

20. DEVELOPMENT WORKFLOW

Do not attempt risky changes to every feature simultaneously.

Follow this sequence:

Step 1 – Project Audit
Inspect existing files and report working, incomplete and broken features.

Step 2 – Critical Fixes
Fix broken navigation, missing files, CSS/JS loading and major runtime errors.

Step 3 – Core Feature Completion
Complete the food database, comparison, meal planner, diary and nutrition tools.

Step 4 – Location
Complete the mandatory Location feature using Google Places API through the existing Worker, with a working Google Maps fallback.

Step 5 – AI and language support
Check NutriBot, language support and verified data integration.

Step 6 – Security
Check Supabase authentication, RLS and API key protection.

Step 7 – Final Testing
Test the website on desktop and mobile.

After each step:

- Explain what was changed.
- List the exact files modified.
- Explain what works.
- Explain what still needs configuration.
- Report any failed tests.

Do not mark a feature complete just because its page or button exists.

A feature is complete only when its main user workflow works.

---

21. FINAL EXPECTED RESULT

Deliver a professional, responsive, India-focused nutrition and food accessibility website.

The final website must allow users to:

1. Discover Indian foods.
2. Understand verified nutrition information.
3. Compare foods.
4. Generate affordable meal plans.
5. Track daily food intake.
6. Discover seasonal and regional foods.
7. Find healthier food alternatives.
8. Understand possible nutrient gaps.
9. Use nutrition calculators.
10. Use the Condition Library.
11. Find nearby food markets and essential services.
12. Access government food resources where reliable listings exist.
13. Ask NutriBot nutrition questions.
14. Save personal information securely.
15. Use the website in supported languages.

IMPORTANT FINAL INSTRUCTION:

Do not create a fake working demonstration.

Do not invent data to fill empty pages.

Do not remove existing working features.

Do not claim completion without testing.

First inspect the existing project and give me a clear implementation report. Then proceed with minimal, safe changes while preserving the current project architecture.