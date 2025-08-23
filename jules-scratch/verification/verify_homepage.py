from playwright.sync_api import sync_playwright, expect

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        try:
            # Go to the homepage
            page.goto("http://localhost:3000", timeout=60000)

            # Wait for the main content to load by looking for the "More Stories" heading
            # This indicates that the initial articles and the hero section have loaded.
            more_stories_heading = page.get_by_role("heading", name="More Stories")
            expect(more_stories_heading).to_be_visible(timeout=30000)

            # Give a little extra time for images to render
            page.wait_for_timeout(2000)

            # Take a screenshot
            page.screenshot(path="jules-scratch/verification/homepage.png")

            print("Screenshot taken successfully.")

        except Exception as e:
            print(f"An error occurred: {e}")
            # Take a screenshot even on error to help debug
            page.screenshot(path="jules-scratch/verification/error.png")

        finally:
            browser.close()

if __name__ == "__main__":
    run()
