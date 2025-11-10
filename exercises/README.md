# From Pull Request to Production: Secure CI/CD with GitHub Actions

Welcome to this hands-on workshop! You'll transform an insecure process and pipeline into a secure, zero‑trust, policy‑governed delivery system. This 90-minute guided workshop is designed to help you learn to progressively harden a repository using GitHub's security features.

In this workshop, you'll learn how to secure your workflows to eliminate the security vulnerabilities and how to improve development processes to reduce opportunities for exploitation.

## Overview

You are the new lead developer on the team that supports the Acme Shop's most popular web application, Hello Worlds. The company has repeatedly been the victim of hackers exploiting vulnerabilities in their CI/CD pipeline and in their deployed code. You've been asked to help them to secure their product and help protect them from future attacks. 

## Exercises

The following exercises are intended to be completed in order. Each exercise builds on the previous one. If you get stuck, feel free to ask for assistance!

- [Exercise 1 - Implement least privilege in workflows](#exercise-1-implement-least-privilege-in-workflows)
- [Exercise 2 - Secure dependencies](#exercise-2-secure-dependencies)
- [Exercise 3 - Zero-trust deployment with OIDC](#exercise-3-zero-trust-deployment-with-oidc)
- [Exercise 4 - Secure the process](#exercise-4-secure-the-process)

## Exercise 1: Implement least privilege in workflows

Most workflows are created quickly without considering the security implications. When run on an internal cluster connected to corporate resources, the impact of a compromised action can be significant. In this exercise, you'll learn how to implement least privilege principles in your GitHub Actions workflows. You will make it less likely for a compromised action to affect your entire workflow.

1. This exercise requires editing some code in your repository. The easiest way to do that is to use GitHub Codespaces. This creates an environment that you can use to edit and test your code without needing to install anything on your local machine. Start by clicking the *Code* button, then the *Codespaces* tab. Then, click *Create codespace on main*.

   ![Create Codespace](images/create-codespace.png)

  This will create and open a Codespace for you in a new tab. This may take a few minutes the first time, but once it's created, you'll see a Visual Studio Code environment in your browser.

1. Open the file `.github/workflows/build-and-publish.yml`. This is where you'll be making your changes.

   ![Select workflow file](images/explorer-workflow-select.png)

1. A common mistake is to put sensitive information in environment variables at the top of the workflow file. The secret you will see there currently is being made available to every step in the workflow, even if those steps do not need it.  It makes it easy for malicious code to exfiltrate the secret since it's available to every Action. It's better to limit the scope of secrets to only the steps that need them, and it's best to avoid secrets altogether if possible (but more on that later). 

   Remove the global environment variable `PUBLISH_KEY` from the top of the file. We'll handle the deployment process in another exercise.

   ![Removing global secrets](images/env-secrets.png)

1. To implement least privilege, we want to ensure that each job only has the permissions it needs to complete its tasks. We'll remove all permissions from all jobs and then add back only what is needed. At the top before `jobs`, add a `permissions` block with `{}` to remove all permissions from all jobs. Our intent is to make each job declare its own permissions explicitly within the job itself.
 
   ![Workflow permissions](images/workflow-permissions.png)

1. Now, update the `build` job's permissions to let it read the repository contents by adding this below the `runs-on` line:
   
   ```yaml
   permissions:
     contents: read
   ```
   
   The results should look like this:

   ![Build job permissions](images/build-job-permissions.png)

1. The `actions/checkout@v4` step may seem harmless, but by default it persists the token it used for cloning the repository into the `.git/config` file. That makes it easy to continue to interact with the repository, but could allow a compromised Action to use Git commands to access other branches or content. In addition, the step is using a version tag `@v4`. Because tags are mutable and can be changed to point to different code, you don't have any strong guarantees about what code is being run. You should always pin to a specific SHA.  Remove these risks by replacing the version with its SHA and adding `persist-credentials: false`:
   
   ```yaml
   - name: Checkout
     uses: actions/checkout@08c6903cd8c0fde910a37f88322edcfb5dd907a8 #5.0.0
     with:
       persist-credentials: false
   ```

   The code will now look like this:

   ![Checkout step](images/checkout-step.png)

1. The current code downloads and runs a script directly from the internet without checking if it's safe or has been tampered with. If someone hacked that website and replaced the script with malicious code, your workflow would happily execute the attacker's code. That's why this is not a safe practice:

   ```yaml
   - name: Setup Node.js
     run: curl -SsL https://npmjs.org/install.sh | bash
   ```

   GitHub provides a safer approach. In your workflow file, delete the entire step that uses `curl` to download the script, and replace it with this safer version that uses GitHub's `actions/setup-node`:
   
   ```yaml
   - name: Set up Node.js
     uses: actions/setup-node@a0853c24544627f65ddf259abe73b1d18a591444
     with:
       node-version: '24'
   ```

   The code will now look like this:

   ![Setup Node.js](images/setup-node.png)

1. When Node installs dependencies using `npm install`, it tries to install the most recent versions of your dependencies. This means that it might be using a different version than the developers. In addition, packages are allowed to run `preinstall` scripts during their installation to configure the development environment. This can be used to install other files or change settings. Fix these issues by replacing `npm install` with `npm ci --ignore-scripts`. This ensures that the exact versions in `package-lock.json` are installed every time (no surprises) and that no scripts in those packages are executed during the installation process.
   
   ![NPM package install](images/package-install.png)
   
1. Many projects need to publish a website by putting the dependencies in a ZIP or TAR package. Right now, the current step is unsafe because it grabs everything, including build tools, the `.git` directory, and sensitive files. This is a common mistake that often leads to the accidental sharing of secrets and source code.  To avoid this, you want to stage only the build outputs into a package and explicitly exclude sensitive directories. 

   First, find and remove this step 

   ```yaml
   - name: Create ZIP archive of all files
     run: zip -r acme-shop.zip .
   ```
   Next, add a new step which captures just the `dist` directory with the built code, and excludes any .git, .github, and hidden files:
   
   ```yaml
   - name: Create an archive of all files
     run: tar --dereference --hard-dereference \
       --directory "./dist" \
       -cvf "$RUNNER_TEMP/artifact.tar" \
       --exclude=.git \
       --exclude=.github \
       --exclude=".[^/]*" .
   ```

1. Right now, the build process (where your code gets assembled) and the deploy process (sends code to its final destination) happen in the same place. This is like preparing food and serving it using the same cutting board -- it could result in contamination! Any time the build environment connects to the deployment environment, scripts and malicious code have an opportunity to access protected resources. To fix this, you want to separate the two steps. 

   In this step, we'll take the TAR file you just created, upload it as a workflow artifact named "github-pages", and make it available to download in later jobs. To minimize our costs, we will ask GitHub to only store it for one day (which is more than enough time for our workflow). 

   Add this second, seperate step right after the tar step, with a blank line in between:
   
   ```yaml
   - uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02
     with:
       name: github-pages
       path: ${{ runner.temp }}/artifact.tar
       retention-days: 1
   ```

1. Great work! The two steps you just added (creating the TAR file and uploading it) are very common when deploying to GitHub Pages. GitHub provides a built-in action that does both of those steps for you automatically, so let's use that to replace the two lines you just created.

   First, find and delete the two steps you just added: 

   ```yaml 
   - run: tar --dereference --hard-dereference \
    --directory "./dist" \
    -cvf "$RUNNER_TEMP/artifact.tar" \
    --exclude=.git \
    --exclude=.github \
    --exclude=".[^/]*" .

   - uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02
     with:
       name: github-pages
       path: ${{ runner.temp }}/artifact.tar
       retention-days: 1
   ```
   Next, replace them with this single step: 
   
   ```yaml
   - name: Upload artifact
     uses: actions/upload-pages-artifact@7b1f4a764d45c48632c6b24a0339c27f5614fb0b #4.0.0
     with:
       path: ./dist
   ```

1. Now it's time to split the deployment process into its own job. This allows the process to start on a new runner that does not have any build processes or scripts that could affect the deployment. To make sure that the deployment only happens if the build process is successful, you'll use `needs` to create a dependency on the `build` job. 

   Add a new job called `deploy` after the `build` job by pasting these lines just before the *Deploy* step:

   ```yaml
   deploy:
     runs-on: ubuntu-latest
     needs: [ build ]
     steps:
       - name: Download built code
         uses: actions/download-artifact@634f93cb2916e3fdff6788551b99b062d0335ce0 # 5.0.0
         with:
           name: github-pages
           path: ./dist
   ```

   Since the job does not declare any specific permissions, it will default to using the values that we set at the top of the file. That means that it has no permissions, so it can't access the source code repository or any other resources. This is a good start, but the job will need specific permissions to deploy the code. We'll add those in a moment.

1. We have a placeholder where the deployment code used to be at the end of the _build_ job. That step has a common security vulnerability -- an injection exploit. Any time you use an expression (`${{ }}`), GitHub replaces that content with the actual value before executing the code. It doesn't attempt to secure or encode the values, meaning that any user-supplied value (such as `github.ref_name`, the name of the current branch) could be used to execute malicious code by using shell commands. For example, a branch named `rm -rf /` would be a disaster! 

   It's also worth mentioning that `run` commands are first written to a temporary script file and then executed. That means that if you use an expression like `${{ secrets.PUBLISH_KEY }}` in a `run` command, the secret will be written to the script file and could be exposed to any other code running on the same machine. This is another reason to use environment variables for secrets.

   To avoid this issue, move untrusted values into environment variables. Replace the *Deploy* step with this code:

   ```yaml
   - name: Deploy
     env:
       REF_NAME: ${{ github.ref_name }}
     run: |
       echo "Deploying $REF_NAME ..."
   ```
   
1. Now you can commit and push this code. Open the Source Control view container by clicking the source control icon in the left sidebar (![Source control](https://raw.githubusercontent.com/microsoft/vscode-icons/main/icons/dark/source-control.svg#gh-dark-mode-only)![Source control](https://raw.githubusercontent.com/microsoft/vscode-icons/main/icons/light/source-control.svg#gh-light-mode-only)).

   ![Select source control](images/source-control-commit-1.png)

1. Hover over the *Changes* section header to see the `+` (add) icon, then click that icon to stage your changes. 

   ![Stage changes](images/source-control-commit-2.png)

1. Next, enter a commit message (or press the *Generate Commit Message* button) at the top of the Source Control panel. 

   ![Create commit message](images/source-control-commit-3.png) 

1. Click the *Commit* button.

   ![Commit message](images/source-control-commit-4.png) 
  
   This adds the changes to the local repository inside the container. You can now push these changes to the remote repository.

1. The *Commit* button has changed to *Sync Changes*. Click that button to push the changes to the remote repository, making your changes available to other developers.

   ![Sync changes](images/source-control-sync-changes.png)

1. Review the workflow run to see the results. You should see two jobs: `build` and `deploy`. All jobs should complete successfully.

## Exercise 2: Secure dependencies

Now we're going to look at ways to secure your dependencies and strengthen your supply chain.

1. First, we will want to open a second terminal in your Codespace since the web application we are working with is set to start automatically and should currently be running in the default terminal session. Press the `+` icon in the terminal panel and select *New Terminal*. 
   
   **NOTE:** If it is not running or has been stopped, you can restart it at any time with `npm run dev`. 

   ![Open new terminal](images/open-new-terminal.png)

1. In your new Codespaces terminal, run `npm audit`.

   ![NPM audit](images/npm-audit.png)

1. Review the results in the terminal. Notice that we have a number of vulnerabilities in our dependencies. These vulnerabilities could be exploited by attackers to compromise our application or its build process. Most languages provide a way to determine if your dependencies have known, published exploits. Developers should run these checks frequently to ensure that they are not using vulnerable packages.   

1. While you could add this check to you workflow and then fix any issues manually, there is an easier way to identify and remediate those problems — Dependabot. Return to the GitHub site with your repository (the one where you created the Codespace) and click *Settings* in the upper-right corner.

   ![Repository settings](images/repo-settings.png)

1. In the left sidebar, click *Advanced Security*.

   ![Advanced security menu](images/repo-settings-ghas.png)

1. Scroll down to the *Dependabot* section and click *Enable* beside *Dependabot security updates*.

   ![Enable Dependabot](images/repo-settings-dependabot-enable.png)

1. You will see a prompt indicating this will also enable Dependabot alerts and dependency graph. Click *Enable*.

   ![Dependabot alert prompt](images/repo-settings-dependabot-alert.png)

1. While we're here, there's also a way to automatically scan our Actions workflows and code for security vulnerabilities. Scroll up to *Code Security* and click *Enable*.

   ![Enable Code Security](images/code-security-enable.png) 

1. Just below *Code Security*, you will see a *Tools* section. Click *Set up* beside *CodeQL analysis*. Then choose *Default*.

    ![Set up CodeQL](images/codeql-setup-default.png)

1. Click *Enable CodeQL*.

    ![Enable CodeQL](images/codeql-default-configuration.png)

1. Attackers like to use your out-of-date dependencies against you. In fact, most exploits use legacy dependencies because companies are often slow to update their supply chain. One of the best ways to avoid security vulnerabilities is to keep your dependencies up to date. Dependabot can help with that too. Scroll back down to the *Dependabot* section and click *Enable* beside *Dependabot version updates*.

   ![Enable Dependabot version updates](images/repo-settings-dependabot-version.png)

   This will open an editor window to create a default configuration in your repository.

1. Update the configuration with the following settings:
   ```yaml
   version: 2
   updates:
     - package-ecosystem: "npm"
       directory: "/"
       schedule:
         interval: "daily"
       open-pull-requests-limit: 5
     - package-ecosystem: "github-actions"
       directory: "/"
       schedule:
         interval: "daily"
       open-pull-requests-limit: 5
   ```

1. In the upper right corner, click *Commit changes*.

   ![Commit changes button](images/dependabot-commit-changes.png)

1. You will see a dialog box. Click *Commit changes*.

   ![Commit changes dialog](images/commit-changes-dialog.png)

1. At the top of your screen, click the *Security* tab.

    ![Security tab](images/security-insights.png)

1. On the left sidebar, click *Dependabot*.

    ![Dependabot vulnerability alerts](images/security-insights-dependabot.png)
    
1. You can now see a list of vulnerabilities in your dependencies. This list will be updated automatically as new vulnerabilities are discovered. In addition, because you chose to enable Dependabot security updates, you will also see pull requests that update those vulnerable dependencies.

   ![Dependabot vulnerability list](images/dependency-alerts.png)

1. Take a moment to review the alerts by clicking on the first alert title. You will notice that they provide you details about the source and scope of the vulnerability, as well as links to more information. This makes it easy to understand the impact of the vulnerability and how to fix it. If there is a related pull request to fix the issue, you will see a *Review security update* button. Click that button to see the proposed changes.

   ![Review security update button](images/review-security-update.png)

   This allows you to quickly review the changes and merge them if they are acceptable. Any workflows that are configured to run based on the pull request will be executed, allowing you to validate that the changes do not introduce any new issues.

There are more options to enhance your security that you'll want to review. For example, instead of getting an update per package, you can get a single pull request that updates all dependencies. This is configurable in the repository's Dependabot settings. If you're an administrator, you also have options to configure and enforce the settings across the repositories in your organization. Take time to explore and understand these settings.

As a developer, you also have an additional tool to help you manage your dependencies – the [dependency review action](https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/configuring-the-dependency-review-action). This action lets you report on new vulnerabilities that are being introduced with known vulnerabilities as well as any licensing requirements that may need to be considered. You can add this action to your pull request workflows to reject pull requests if the vulnerabilities exceed a threshold or if a dependency is using an unapproved license. This is a powerful way to ensure that your code remains secure and compliant.

## Exercise 3: Zero-trust deployment with OIDC
Most deployments rely on shared secrets stored in your repository. These can be accidentally exposed in logs, exfiltrated by malicious workflows, or never rotated (allowing for ongoing exploits).  OpenID Connect (OIDC) is a secure authentication protocol that issues temporary tokens instead of requiring you to manage long-lived secrets. OIDC eliminates risks by generating a fresh token each time your workflow runs. Each token proves your workflow's identity and expires quickly, so it can't be stolen or reused like traditional credentials.

In this exercise, you'll deploy your code to GitHub Pages using only OIDC tokens that GitHub generates automatically for your workflow.

1. First, let's define an environment. An environment restricts when and how an Actions job can deploy code. Start by clicking *Settings* in the upper-right corner of your repository. Then click *Environments* in the left sidebar.

   ![Environment settings](images/settings-environments.png)

1. Click *New environment*.

   ![New environment button](images/new-environment.png)

1. Name the environment `gh-pages` and click *Configure environment*.

   ![Define environment](images/environments-add.png)

   You'll notice that you can use environments to require specific reviewers, configure automated rules for approval, restrict deployments to specific branches, and more. Environments also can introduce their own secrets and variables to a job that uses the environment. Actions jobs that use an environment must pass all of the deployment protection rules before the job will be allowed to run. As a result, environments can limit how and when code is deployed and can restrict access to production secrets.

1. We're going to configure our repository to deploy to a built-in web hosting service called GitHub Pages. This service is free and easy to use, making it ideal for hosting static websites. On the left sidebar, click *Pages*. Then, under *Source*, select *GitHub Actions*

   ![Configure Pages](images/configure-pages.png)

   Behind the scenes, the Pages site has three requirements for deployment:
   - The code must be deployed using the gh-pages environment
   - The workflow must have `pages: write` permission
   - The workflow must use OIDC to authenticate to Pages. This provides a secure, short-lived token that can be used to verify the identity of the workflow (and selected details) without needing any secrets.

1. Return to your Codespace. You may need to reopen the Codespace if it has automatically stopped.

1. The deploy job needs to be configured to use the `gh-pages` environment and granted specific permissions for GitHub Pages deployment.

   In the `build-and-publish.yml` workflow file, update the deploy job configuration (the lines before `steps:`). Add the `environment` and `permissions` settings as shown:

   ```yaml
   deploy:
     runs-on: ubuntu-latest
     needs: [ build ]
     environment: gh-pages
     permissions:
       pages: write
       id-token: write
     steps:
       - name: Deploy to GitHub Pages
         uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # 4.0.5
   ```

   What's included:
      - `environment: gh-pages` - Links this job to the `gh-pages` environment 
      - `permissions:` - Grants necessary permissions for deployment
      - `id-token: write` - Allows the job to request an OIDC token
      - `actions/deploy-pages` - The actual deployment action that publishes your site to GitHub Pages

   By defining an `environment`, the job will now be subject to any deployment protection rules that are defined for that environment. The OIDC token that is issued to the job will also include details about the environment, allowing Pages to verify that the job is being executed in the correct context. Since we're using an OIDC token, we need `id-token: write` permission to allow the job to request the token.

1. Commit and push your changes.

1. Review the workflow run to see the results. You should see that the `deploy` job is now using the `gh-pages` environment and has the required permissions.

1. Return to the *Pages* settings page for your repository. You should see a message that provides a link to your published site. Click the link to view your site.

   ![Published site](images/pages-site-url.png)

OIDC provides a secure way for two systems to communicate without needing to share secrets. This reduces the opportunity for exploitation, since systems get just-in-time access to resources they need. Consider exploring this further by trying the following:

- Remove the `environment` line and see that the deployment fails because the job is not attempting to deploy using the expected environment.
- Configure the environment settings to only allow deployments from a specific branch. Notice that the environment will fail the job.
- Remove the `pages` or `id-token` permissions and observe the results

Cloud providers such as Amazon (AWS) and Microsoft (Azure) also support OIDC. Both of these require some additional configuration to establish trust between GitHub and the cloud provider. They both require you to associate specific claims with a role or identity that is used to access resources. This ensures that only repositories and workflows running in the expected context can access the resources. Take time to explore how to [configure OIDC with AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) and [configure OIDC with Azure](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-azure) to learn more.

## Exercise 4: Secure the process

You've now seen some ways to secure your workflows, supply chain, and deployments. Especially when there are compliance requirements, it's also important to secure the process. That means ensuring that changes cannot be created and deployed to production without review. This is called *Segregation of Duties (SoD)*, and it is a key principle for securing your development process. One way we can do this in GitHub is by using rulesets to enforce reviews by additional team members. We can also use rulesets to require that specific paths in the repository are always reviewed by specific teams.

In this exercise, you'll learn how to use rulesets and `CODEOWNERS` to ensure that changes to your code are always reviewed and approved by the right people. For this exercise, you'll work in the GitHub site rather than in Codespaces.

1. Working with a partner, invite them to your repository as a collaborator with write access. Select *Settings*, then *Collaborators and teams*. Then, click *Add people*. Find your partner's GitHub username and select them.

   ![Add collaborator](images/repo-add-people.png)

1. You will see a dialog to invite that user to your repository. Click the *Write* permission and then press *Add selection*.

   ![Invite user to repository](images/repo-invite-user.png)

     In order to approve pull requests, you must be a contributor to the repository. That means you need to be a member with write privileges (or higher). Have your partner open your repository on their machine and accept the invitation.

1. In the upper left corner of the site, select the *Code* tab. Click *Add file*. Then click *Create new file*.

   ![Add new file](images/code-add-file.png)

1. Add the following to the CODEOWNERS file, replacing `@someuser` with your partner's GitHub username (including the `@` symbol).

   ```
   /.github/workflows/ @someuser
   CODEOWNERS @someuser
   ```

   A [CODEOWNERS](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) file will automatically request reviews from the specified users or teams when changes are made to the specified paths. In this case, any changes to the `.github/workflows/` directory will require a review by your partner. That means that users can't change how a deployment works without a specific person reviewing the file. By including `CODEOWNERS`, you also make sure that attempts to change these requirements will also require review.

1. Click *Commit changes...* and commit the file to the `main` branch. 

1. You need to ensure that GitHub will enforce the review requirements. Click *Settings* and choose *Rules* on the left sidebar. Then, click *Rulesets*. Press *New ruleset* and then choose *New branch ruleset*.

   ![Repository rulesets](images/repo-create-ruleset.png)

1. Name your ruleset `Main branch`.

   ![Name ruleset](images/ruleset-name.png)

1. Change the enforcement status to *Active* so that the rules will be enforced.

   ![Activate ruleset](images/ruleset-enforcement.png)

1. Scroll down to *Target branches* and click *Add target*. Then click *Include default branch*

   ![Target branches](images/ruleset-target-branch.png)

   This will ensure the ruleset is applied to the default branch, even if the default branch name changes in the future. Since the current default branch is `main`, these rules will apply to that branch.

1. Scroll down to the rule *Require a pull request before merging* and select it. Change the *Required approvals* to `1` and check *Require review from Code Owners*. 

   ![Require pull request](images/ruleset-require-pr.png)

   This will ensure that all changes to the `main` branch must be made through a pull request and that the pull request must be approved by at least one person (other than the person that created the pull request). In addition, if the pull request changes any files that are covered by the `CODEOWNERS` file, it must be approved by one of the specified code owners.

   Neither of these checks can be satisfied by the person who created the pull request. Since the user created the PR, they can't also approve it. This ensures that at least two people are involved in the change process. Since the user is not the code owner, they also can't satisfy that requirement.
   
   The partner, however, is the code owner. If they approve the changes, they satisfy the `CODEOWNERS` requirement and count as an approver. You will need them to approve any attempts to merge changes to the `main` branch.
   
   For production systems, the general recommendation is to require at least two approvers. This adds an additional layer of security by ensuring that no single person can approve all of the changes.

1. Scroll to the bottom and click *Create*. The ruleset will now be active and will enforce the requirements on any attempts to merge changes to the `main` branch.

   ![Create ruleset](images/ruleset-create.png)

1. Now it's time to test your changes. Click on the *Code* tab. Then, navigate to the workflow in `.github/workflows`.

1. Click the pencil icon to edit the file.

   ![Edit workflow](images/edit-file-icon.png)

1. Add a comment to the top of the file, then press *Commit changes...*.

   ```
   ####################################
   # Build and Publish Website
   ####################################
   ```

1. You will notice that when you try to commit the change, you are prompted to save to a different branch and create a pull request. This is because the ruleset requires that all changes to the `main` branch be made through a pull request. Press the *Propose changes* button.

   ![Propose changes](images/propose-changes.png)

1. You will now see the *Open pull request* page. Click *Create pull request* to start a request to merge your changes into the `main` branch.

   ![Open pull request](images/create-new-pr.png)



As further exercises, try experimenting with your ruleset configuration. Add an additional partner to the repository. Notice that they can approve any pull request for you that doesn't include changes to CODEOWNERS or to files in the `.github/workflows` directory. Try increasing the required number of approvers to `2` and see how that affects your ability to merge changes.

To ensure code quality, we usually also enable an additional rule in the ruleset: *Require status checks to pass*. We can then select a specific job and add it as a required check. We often use this to ensure that the code can be built and passes its tests before we allow it to be merged. This ensures that broken code is not merged into the main branch. Try adding this rule and selecting the `build` job as a required check. Notice that you will not be able to merge your pull request until the `build` job completes successfully.

It's worth mentioning that for production development, we often use a separate job for tests as well. This allows us to run tests in parallel (speeding up the process), but more importantly it allows the tests to be executed in a clean environment without the influence of any build tools or scripts. This reduces the opportunity for a compromised build process to affect the tests. This isn't a hard requirement, but it's a security practice that is worth considering when your code will support it.

## Next Steps

Congratulations! You've transformed a vulnerable CI/CD pipeline into a secure, governed system. You've also learned how to configure the repository to enforce segregation of duties, ensuring that no single person can make and deploy changes without review. This isn't the end of the journey, however. Security is a process, not a destination. There are always new threats and vulnerabilities to consider, and there are additional techniques and practices that can help add additional layers of protection to your development process. Here are some suggestions for additional studies:

- **Artifact provenance & attestation**: Explore [Supply-chain Levels for Software Artifacts (SLSA)](https://slsa.dev) to learn more about securing your supply chain, and consider exploring their [generators](https://github.com/slsa-framework/slsa-github-generator) to help create your workflows
- **Software Bill of Materials (SBOM)**: Generate and store SBOMs to track and report on all components and licenses in your builds
- **Runtime policy enforcement**: Implement policy gates that verify attestations before allowing code to deploy to your production cloud environments
- **Container security**: Use signing, attestations, SBOMs, and vulnerability scanning to further secure your container supply chain
- **OSS scorecards:** Integrate OSS Scorecards to continuously assess the security posture of your dependencies. For example:

   ```yaml
   - name: Run Scorecards
     uses: ossf/scorecard-action@0864cf19026789058feabb7e87baa5f47c820c84 # v2.3.1
     with:
       results_file: results.sarif
       results_format: sarif
       publish_results: true
   ```
