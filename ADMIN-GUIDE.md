# Admin panel guide

This is a short guide for the people who look after the BWF website.
You do not need to know any code.

## Log in

1. Open `your-website-address/admin`.
2. Enter your email and password.
3. When you finish, press **Log out**, especially on a shared computer.

Forgot your password? Press "Forgot password" on the login page and follow the email.

There are two kinds of accounts:

| | Editor | Owner |
|---|---|---|
| Website text, photos, contact details, colours, SEO | Yes | Yes |
| Admissions, donations, messages | No | Yes |
| Bank and wallet details | No | Yes |
| Admin users, activity log | No | Yes |

## Change text on the website

1. Open **Website content** and choose the page.
2. Change the English and the Urdu. They are side by side.
3. Press **Save draft**. Visitors cannot see a draft.
4. Press **Preview English** or **Preview Urdu** to see how it will look.
5. Press **Publish**, check the list of old and new text, then press **Publish now**.

In lists (for example questions and answers) you can add, edit, move, hide or delete an item.
**Hide** is safer than **Delete**: you can show it again later.

## Undo a mistake

Open **Older versions**, choose the page and press **Restore**. The old version opens as a
draft. The website changes only when you press **Publish**.

## Photos

- Open **Images** to upload a photo. JPG, PNG and WebP work.
- Write a short description in English and Urdu, for example "Children reading in class".
  Do not write children's names.
- **Replace** changes a photo everywhere it is used, as drafts. Open each page and publish it.
- A photo that is still in use cannot be deleted.
- Anyone on the internet can see an uploaded photo. Do not upload documents or CNIC photos.

## Bank and wallet details (owner)

Open **Payment details**. Before publishing you see the old and new numbers and must enter
your password again. **Compare every number with the bank's own paper.** Then open the
Donate page and check it once more. Tell your developer too, so the backup copy is updated.

## Admissions (owner)

- Search by name, phone or tracking number, or filter by status, class, test centre and date.
- Open an application to change its status or add a private note. The family cannot see notes.
- Under **Documents**, press **View** to open the receipt, photo, father's death certificate or
  CNIC in a new tab. The link works for one minute. Press **View** again if it stops working.
- Only owners can open documents. Do not share the link, and do not leave downloaded copies on
  a shared computer.
- Check the fee yourself: compare the receipt and the transaction ID with the bank or
  Easypaisa account. The website does not check payments.
- Older applications were sent with the old form. Their answers are marked "old form".
- **Download as CSV** makes an Excel file. It contains children's private data: keep it
  safe, do not send it on WhatsApp, and delete it when you no longer need it.

### Admission form text

Open **Website content**, then **Admission page**. You can change the important information,
the labels, the error messages and the text after sending.

- If the fee changes, change it in **Important information** and in **Form: fee**.
- Bank and Easypaisa numbers come from **Payment details**. Keep the name "Easypaisa" there,
  because the form finds that wallet by its name.
- Your developer must add a new class or test centre, or replace the PDF.

### Storage space

Uploaded documents use the storage space of the Supabase plan. Ask your developer to check it
every month during admissions. Files from unfinished applications can stay behind; your
developer can remove them in Supabase.

## Donations (owner)

Check your bank or wallet first. Press **Mark as verified** only when the money has arrived.

## Messages (owner)

Press **Mark as read** after reading and **Archive** when it is dealt with. Nothing is deleted.

## Add or remove a person (owner)

1. Your developer creates the login in Supabase.
2. Open **Admin users**, enter that email and choose Editor or Owner.
3. When someone leaves, press **Remove** the same day.

Never share one login between two people. The **Activity log** shows who changed what.
