AI used: ChatGPT
Date: 07.11.2026
Purpose: Understanding the useProfileData hook for fetching profile data.
Outcome: Explanation of the generic type, authentication state, and how the hook trakcs loading and errors.

Date: 15.11.2026
Purpose: Ensure the calendar only opens when the user clicks the date input or calendar button.
Outcome: Fixed the dialog state logic so the calendar remains closed on initial page load and opens when requested.

Purpose: Improve the apperance and usability of the calendar.
Outcome: Added spacing between dates, hover effects, selected-date styling, and customized navigation arrows nd month headings using Tailwind CSS.

Purpose: Prevent user from selecting invalid booking dates.
Outcome: Configured DayPicker to disable past dates and optionally today's date.

Purpose: Allow users to close the calendar using the Escape key.
Outcome: Used the native dialog's onCancel and onClose events to synchronize the dialog's visibility with React state.

Purpose: Ensure selected dates are displayed correctly in the booking form.
Outcome: Indentified the need to lift the selected date range state to the parent component and pass it to the calendar and form through props.

Date: 24.11.2026
Purpose: While building I got a notification about Vite's chunk size warning.
Outcome: Suggested using lazy routering to prevent website downloading unused pages. Fixed and ran build again with much smaller result.

Date: 04.12.2026
Purpose: Troubleshoot why profiles, bookings, and venues in Roveniq showed “API key is not configured” after deployment to Netlify.
Outcome: Identified that the last production build ran before VITE_API_KEY was added to Netlify. Learned that Vite reads this variable during the build, so a new production build is needed for the change to take effect.

AI used: Claude
Date: 14.11.2026
Purpose: Venues card icons not showing right color
Outcome: Icon not names correctly. Used class names icon-text and text-color-icon which was incorrect. Needed to be changed to text-icon to work.

Date: 18.11.2026
Puropse: After deleting or editing the venue, the page was reloading.
Outcome: Suggested fetching instead of reloading the whole browser.

Date: 19.11.2026
Purpose: Bug where venues no longer could be added to favorites
Outcome: Home page venue list had been given the same setting as the "My venues" list on the profile page. This hid the heart button on the cards and showed "Edit Venue" where "Book Now" should be.

Date: 24.11.2026
Purpose: Help with fixing list and search to cover every venue.
Outcome: Pointing out that when searching, all venues are fetched once and filtered, so can still search by city and country. Also suggested changes to the "Loved by travelers" section so it looked at the whole API and not just on the first page.

Purpose: Fixing a bug where going back from a venue rsset the list to page 1.
Outcome: Pointed out the page number and search to be saved in the URL, so the back button retuns to the same page and search.

Purpose: The text on searchbar seemed to be cut off when scaling down.
Outcome: Changed settings to stretch, while increasing and decreasing the flex on large screen.

Date: 05.12.2026
Purpose: Lighthouse not able to preform checks on deep pages because it failed on refresh
Outcome: Adding public/_redirects to stop netlify returning 404 when opening direct links.

Purpose: Lighthouse pointing out images had no fetchPriority=high
Outcome: Made it clear what images needed fetchPriority and which needed loading=lazy for better loading

Purpose: Lighthouse giving render-blocking request
Outcome: Proposing to making it load Google fonts wthout blocking first render
Attributions:
https://daypicker.dev/start
https://coolors.co/360568-5b2a86-7785ac-9ac6c5-a5e6ba
https://dribbble.com/
