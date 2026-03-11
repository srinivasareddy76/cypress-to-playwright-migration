
# Playwright Test Suite - Migrated from Cypress

This repository contains a complete Playwright test suite migrated from the original Cypress implementation for testing the training.bigbyte.academy application.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
```bash
npm install
npx playwright install
npx playwright install-deps
```

### Running Tests
```bash
# Run all tests
npm test

# Run tests in headed mode (visible browser)
npm run test:headed

# Run tests with UI mode (interactive)
npm run test:ui

# Run tests in debug mode
npm run test:debug

# Run tests on specific browsers
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run mobile tests
npm run test:mobile

# View test report
npm run report
```

## 📁 Project Structure

```
playwright-migration/
├── tests/                 # Test files
│   ├── article.spec.js    # Article creation, editing, deletion
│   ├── comments.spec.js   # Comment functionality
│   ├── header.spec.js     # Navigation header tests
│   ├── home.spec.js       # Home page functionality
│   ├── login.spec.js      # Login scenarios
│   ├── profile.spec.js    # User profile tests
│   ├── register.spec.js   # User registration
│   └── settings.spec.js   # User settings
├── fixtures/              # Test data files
├── selectors/             # Element selectors
├── utils/                 # Utility classes
│   └── api-helpers.js     # API interaction helpers
├── playwright.config.js   # Playwright configuration
└── MIGRATION_SUMMARY.md   # Detailed migration notes
```

## 🧪 Test Coverage

### Authentication & User Management
- ✅ User registration with validation
- ✅ Login/logout functionality
- ✅ User settings management
- ✅ Profile page interactions

### Content Management
- ✅ Article creation and editing
- ✅ Article deletion
- ✅ Comment system
- ✅ Article favoriting

### Navigation & UI
- ✅ Header navigation (logged in/out states)
- ✅ Home page functionality
- ✅ Feed management
- ✅ Tag system

### Cross-Browser Testing
- ✅ Desktop Chrome, Firefox, Safari
- ✅ Mobile Chrome and Safari
- ✅ Responsive design validation

## 🔧 Configuration

The test suite is configured to run against `https://training.bigbyte.academy/#` with the following settings:

- **Viewport**: 1266x768 (matching original Cypress config)
- **Timeout**: 15 seconds per action
- **Retries**: 1 retry on CI, 0 locally
- **Parallel execution**: Enabled for faster test runs

## 🛠 Utilities

### ApiHelpers Class
Provides methods for API interactions:
- `register()` - Create new user accounts
- `createArticle()` - Create test articles
- `deleteArticle()` - Clean up test data
- `followUser()` / `unfollowUser()` - User relationship management

### Network Mocking
Tests include examples of:
- API response mocking
- Network delay simulation
- Request/response validation

## 📊 Migration Notes

This test suite was migrated from Cypress with the following improvements:

### ✨ Enhancements
- **Multi-browser support**: Tests run on Chromium, Firefox, and WebKit
- **Mobile testing**: Built-in mobile browser emulation
- **Better performance**: Parallel execution and faster startup
- **Improved debugging**: Trace viewer and UI mode
- **Modern syntax**: Native async/await support

### 🔄 Key Changes
- `cy.get()` → `page.locator()`
- `cy.visit()` → `page.goto()`
- `cy.request()` → `request` fixture with ApiHelpers
- `cy.intercept()` → `page.route()` and `page.waitForResponse()`
- Custom commands → Utility classes

## 🐛 Troubleshooting

### Network Issues
If tests fail with network errors:
1. Ensure internet connectivity
2. Check if `training.bigbyte.academy` is accessible
3. Verify firewall/proxy settings

### Browser Issues
If browser installation fails:
```bash
npx playwright install-deps
npx playwright install
```

### Test Failures
1. Check the HTML report: `npm run report`
2. Run in debug mode: `npm run test:debug`
3. Use UI mode for interactive debugging: `npm run test:ui`

## 📈 CI/CD Integration

### GitHub Actions Example
```yaml
name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: 18
    - name: Install dependencies
      run: npm ci
    - name: Install Playwright
      run: npx playwright install --with-deps
    - name: Run tests
      run: npm test
    - name: Upload report
      uses: actions/upload-artifact@v3
      if: always()
      with:
        name: playwright-report
        path: playwright-report/
```

## 🤝 Contributing

1. Follow the existing test patterns
2. Use the ApiHelpers class for API interactions
3. Add proper assertions and error handling
4. Update selectors in the `selectors/` directory
5. Run tests locally before submitting changes

## 📚 Resources

- [Playwright Documentation](https://playwright.dev/)
- [Migration Guide](./MIGRATION_SUMMARY.md)
- [Original Cypress Repository](https://github.com/helenanull/cypress-example)

---

**Note**: This test suite requires network access to `training.bigbyte.academy` to function properly. All tests are fully migrated and ready for execution in environments with proper connectivity.

