# Firebase staff portal activation

Dedicated project: `mcmud16-district`. Website hosting remains on the linked Vercel `mcmud16` project. Do not change the district custom domain.

Always specify `--project mcmud16-district` for district Firebase administration commands. The shared tool/CLI environment may default to a different project; its reported billing or configuration must not be assumed to describe this district. Emulator tests deliberately use `--project demo-mcmud16-tests` instead.

## Completed

- Firestore created and reviewed public records imported with existing IDs and document links preserved.
- Firestore permissions deployed. Private drafts and audit records require a verified account carrying the server-assigned `districtAdmin` custom claim. Public visitors cannot write.
- Firebase client adapter supports live public reads, staff sign-in/reset/sign-out, meeting/document/content writes, and PDF uploads.
- Content writes and an audit entry commit in the same Firestore batch. Existing UI history entries may also be recorded.
- PDF upload rules allow verified staff to create PDF files up to 20 MB, with immutable object names. The public-documents folder is public; never upload confidential files there. Private page drafts are held separately in Firestore.

## Required before enabling production

1. Link this Firebase project to the approved existing Blaze billing account. Cloud Storage provisioning requires Blaze. Do not assume usage will always remain free.
2. Enable email/password sign-in and password reset in Firebase Authentication. Register the Vercel and local development URLs as appropriate for authentication actions. Disable end-user account creation through the Authentication configuration; provision approved staff centrally.
3. Create the default Cloud Storage bucket, select its region, and deploy `firebase/storage.rules` using `firebase deploy --only storage --project mcmud16-district`.
4. Obtain the approved staff email list. Create accounts without emailing credentials; let staff establish their own passwords. Verify email ownership and assign `districtAdmin: true` through a trusted administrator operation. Never grant staff permissions based on a browser-side role field. Provide a process to revoke the claim and active sessions when staff leave.
5. Copy public Firebase web configuration into local/Vercel environment variables: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_APP_ID`. These are Firebase client identifiers, not administrative credentials. No service-account private key belongs in a VITE variable.
6. Deploy a preview. Verify a real authorized account can save a Regular and Special meeting, publish/restore a PDF in its selected section, publish a board change, and save a private draft. Verify public visitors see published changes on a fresh visit and cannot read drafts or write data. Reverse any test changes and preserve audit history.
7. Verify the live PDF upload/download path, password reset, signed-out/unauthorized errors, and storage rules. Establish database and file backups with a restore check. Configure usage alerts. MFA is not yet implemented and must be evaluated/configured before claiming it is enforced.
8. Update privacy wording to describe the actual enabled Firebase services, then enable production configuration and redeploy. Until activation, the existing snapshot and locked portal remain in use.

## Checks

Run `npm run build`, `npm run lint`, `npm test`, and `npm run test:firebase`. The Firebase test command uses a separate demo emulator project and never writes test records to production.

Existing originals stay under `public/migrated` and `public/stormwater`. Archived document metadata becomes staff-only, while historical direct file links remain available. Do not use archive as a confidentiality mechanism.

## Public access and monthly publishing

Published district PDFs are intended for anonymous viewing and downloading. Staff authentication protects changes, not resident access. The Vercel board-review preview has a separate review-access gate; that must not become the public site's document-access policy.

Current imported originals are deployment files. The Firebase database contains an earlier 58-record document catalog; the current reviewed snapshot has 80 records. Do not enable live reads until the newer reviewed records, structured disclosures and meeting relationships have been reconciled into Firebase. Importing the catalog does not move the PDF bytes into Storage: existing `/migrated/` and `/stormwater/` links can remain in place permanently. New staff uploads will go into Firebase Storage with their catalog entries in Firestore. Google Drive is a source archive, not a required publishing dependency.

Once activation and an actual authorized-account publishing test are complete, the routine is:

1. Sign in to Staff portal with an approved, verified district staff account.
2. In Meeting records, add the confirmed date, time, regular/special type and location. Saving publishes the calendar entry and supplies the next-meeting panel. Do not create a confirmed meeting from an assumed recurring date.
3. In Documents, choose Meeting agendas, enter a clear title and meeting date, select the meeting, choose the PDF, and review before publishing. This publishes a public file and catalog record. Attach the published agenda in the meeting editor as well so the staff record explicitly identifies its agenda.
4. Open the public calendar and agenda in a signed-out browser to confirm the correct document, date and location. A refresh should show the saved change; routine publishing must not require a Vercel rebuild.
5. For a special meeting, use the same steps with Special meeting selected. For cancellations or changes, edit the saved meeting and publish the applicable notice according to district procedure; retain original records.
6. After minutes are approved, choose Meeting minutes, upload the approved PDF and link its meeting. Do not label a draft approved. Historical minutes remain available by year.
7. Publish budgets, audits, notices and other records in their respective libraries. Replacing a file creates a new file object; it does not overwrite an existing original. Archive hides a catalog entry and can be reversed; it does not revoke the original public PDF URL or substitute for district retention requirements.

Private page drafts and staff publishing history are separate from the public catalog. The PDF upload area accepts public documents only; it is not private draft-file storage. Staff must review documents before uploading them there. Establish backups/restore checks, approved staff revocation and MFA, upload limits and usage alerts before treating the live portal as production-ready.

A successful activation test must prove both sides: an approved user can upload and publish a real test document and meeting update, while a signed-out reader can view them and cannot write, read drafts, change roles, overwrite originals or delete files. The emulator suite covers these access rules locally; it does not establish that the intended live project, billing, accounts, Storage and deployment are configured correctly.
