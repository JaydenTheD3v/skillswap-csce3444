# SkillSwap usability and accessibility evaluation

Automated Playwright runs used Chromium at 390 × 850 and 1280 × 850. Registration, sign-in, profiles, sessions, and messaging used mocked Supabase HTTP responses. The message exchange used two separate browser contexts with distinct mock identities and shared fixture data. These findings describe browser behavior observed by the evaluator. No human participants or live Supabase calls were involved.

| Scenario | Tasks attempted and completed | What worked well | Observed friction and recommendation |
| --- | --- | --- | --- |
| 1. Register, sign in, complete profile | Submitted registration, saw the confirmation prompt, tried an invalid password, signed in, edited bio and teaching skills, saved, and reloaded. | The login error was visible and saved edits reappeared after reload. | Profile changes spanned separate detail and skill sections with a single save button below both. Added instructions at the top naming the save action and where changes appear. Validate the wording and confirmation email handoff with first-time users. |
| 2. Find a peer who teaches Python | Searched for Python, found the matching peer, opened their profile, and returned to the results. | The result explained the mutual exchange. | Browser Back cleared the query in the 390 px baseline run. Search and match filters now live in the URL, and the student profile carries them back to Discover. Retest browser history on Safari and Firefox. |
| 3. Initiate and reply to a private conversation | Started a conversation from a profile, sent a message, reloaded the history, replied from a second browser context, and fetched the reply in the first. | The profile provided a direct entry point and both identities could read the exchange. | Refreshing the conversation list cleared an unsent draft at both widths. The open thread now stays mounted during list refresh. Validate the manual refresh flow with students and assess whether automatic updates would help. |
| 4. Create, join, leave, and manage a session | Joined and left a campus session, created a virtual session, checked its meeting link, and cancelled it as host. Also exercised backing out of cancellation after the fix. | The join and leave status messages were visible, and the virtual meeting link appeared after creation. | The baseline cancellation took effect on the first click. Hosts now see the impact and can keep the session or confirm cancellation. Verify the effect on another signed-in student against staging. |
| 5. Mobile layout and keyboard navigation | Checked horizontal overflow on auth, profile, Discover, Messages, and Sessions. Used Tab and Enter to skip navigation and open the account menu, then verified Escape returns focus to the trigger and activated logout with the keyboard. | No horizontal overflow was detected on the checked screens. The baseline showed a visible focus indicator. | Baseline first Tab focused the brand link and offered no way to skip the header. Added a skip link and explicit focus return for the account menu. Next, test with a screen reader and physical touch device. |

## Top three improvement areas

1. **Preserve work and context.** Keep Discover search and filters across navigation. Preserve the active message and its draft during conversation-list refresh.
2. **Prevent irreversible mistakes.** Ask hosts to confirm before cancelling a session for everyone who joined.
3. **Make navigation predictable by keyboard.** Offer a skip link and return focus to the account menu trigger on Escape.

## Before and after

Screenshots use the 390 px Chromium viewport and mock data. In the baseline, the cancellation click immediately shows success. After the change, the same click presents a choice before making the request.

| Interaction | Before | After |
| --- | --- | --- |
| First Tab on sign-in | [Brand receives focus](images/before-keyboard.png) | [Skip link receives focus](images/after-keyboard.png) |
| Host selects Cancel session | [Session cancelled immediately](images/before-sessions.png) | [Confirmation controls](images/after-sessions.png) |

## Release check and presentation takeaway

All five scenarios completed in the post-change run at both widths. The post-change checks confirmed that the Python search and draft survive their respective transitions, hosts can back out of cancellation, and the skip link moves focus into main content. All seven unit tests and the production build passed.

The biggest usability gains were preserving student input and preventing accidental cancellation. This was an automated evaluation, with focused keyboard checks and viewport checks. It establishes neither human satisfaction nor accessibility conformance. Live authentication, email delivery, backend authorization, physical device behavior, and assistive technology compatibility remain outside this evaluation. No database changes were made.
