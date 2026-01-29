# Claude Code Review Setup Guide

This guide explains how to configure your repository to require Claude code review before merging PRs.

## Branch Protection Rules

To prevent PRs from being merged before Claude reviews the code, you need to configure branch protection rules:

### Step 1: Navigate to Branch Protection Settings

1. Go to your GitHub repository
2. Click on **Settings** tab
3. Click on **Branches** in the left sidebar
4. Under "Branch protection rules", click **Add rule** (or edit existing rule for your main branch)

### Step 2: Configure Protection Rules

Configure the following settings:

1. **Branch name pattern**: Enter your main branch name (e.g., `main` or `master`)

2. **Require a pull request before merging**: ✅ Check this
   - Optional: Require approvals (set to 1 or more)

3. **Require status checks to pass before merging**: ✅ Check this
   - Click **Add status checks**
   - Search for and select: **Claude Code Review**
   - ✅ Check "Require branches to be up to date before merging" (optional but recommended)

4. **Do not allow bypassing the above settings**: ✅ Check this
   - This ensures even admins must wait for Claude's review

5. Click **Create** or **Save changes**

### Step 3: Verify Setup

Create a test PR and verify that:
- The "Claude Code Review" status check appears
- The merge button is blocked until Claude completes the review
- The status shows as "pending" while Claude is reviewing
- The status shows as "success" or "failure" after review completes

## Workflow Files

### claude-code-review.yml
This workflow automatically runs on all PRs and:
- Triggers on PR open, synchronize, ready_for_review, and reopen events
- Sets a "pending" status while reviewing
- Sets "success" or "failure" status when complete
- Creates a commit status that can be used as a required check

### claude.yml
This workflow allows team members to manually invoke Claude by:
- Mentioning `@claude` in PR comments, review comments, or issues
- Useful for follow-up questions or additional reviews

## Customization Options

### Filter by File Types
Uncomment and modify the `paths` section in `claude-code-review.yml`:
```yaml
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
  - "src/**/*.js"
  - "src/**/*.jsx"
```

### Filter by PR Author
Uncomment and modify the `if` condition in the job:
```yaml
if: |
  github.event.pull_request.user.login == 'external-contributor' ||
  github.event.pull_request.author_association == 'FIRST_TIME_CONTRIBUTOR'
```

### Skip Claude Review (Emergency Bypass)
If you need to merge urgently without Claude's review:
1. Temporarily disable the branch protection rule, OR
2. Add a label like `skip-claude-review` and update the workflow with:
```yaml
if: |
  !contains(github.event.pull_request.labels.*.name, 'skip-claude-review')
```

## Troubleshooting

### Status Check Not Appearing
- Verify the workflow file is in `.github/workflows/`
- Check that `CLAUDE_CODE_OAUTH_TOKEN` secret is configured
- Ensure the workflow has run at least once (push a commit to trigger it)

### Still Able to Merge Without Review
- Verify branch protection rule is enabled for the correct branch
- Check that "Require status checks to pass" is enabled
- Ensure "Claude Code Review" is in the list of required status checks
- Verify "Do not allow bypassing" is checked

### Workflow Fails Immediately
- Check that the `CLAUDE_CODE_OAUTH_TOKEN` secret is properly configured
- Verify the token has not expired
- Check workflow logs for specific error messages

## Additional Resources

- [Claude Code Action Documentation](https://github.com/anthropics/claude-code-action)
- [GitHub Branch Protection Rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [GitHub Status Checks](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks)
