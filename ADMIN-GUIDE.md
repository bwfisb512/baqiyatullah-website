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
| Opening and closing admissions | No | Yes |
| Highlights strip | Yes | Yes |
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

## Highlights (the moving strip)

Open **Highlights**. The **Live preview** at the top shows both languages as you type.

- **Strip:** turn it on or off, choose the home page only or all pages, and choose the speed.
- **Captions:** press **Add caption**, then write the English and the Urdu (up to 200 letters each).
  You can move, hide or delete a caption.
- **Link (optional):** a page of this website, for example `/donate`, or a link that starts with
  `https://`.
- **Show from / Show until (optional):** Pakistan time. The caption appears and goes by itself.
  Do not write anything secret, even with a future date.
- **Automatic admission caption:** shown first while admissions are open, and removed when they
  close. The dates come from **Admission settings**. A start date is shown only if admissions opened
  by themselves on a date. Keep the words `[start]` and `[end]`: the dates go there.
- Press **Publish** when you are ready. Use **Older versions** to undo.

If no caption is active, visitors see no strip. First-time visitors to the English site see it after
they answer the language question.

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
- Press **Print in English** or **Print in Urdu** to print the family's filled form again, for
  example if they lost it. Choose "Save as PDF" in the print window to save a file. It contains
  private data: give it only to the family.
- Older applications were sent with the old form. Their answers are marked "old form".
- **Download as CSV** makes an Excel file. It contains children's private data: keep it
  safe, do not send it on WhatsApp, and delete it when you no longer need it.

### Open or close admissions

Open **Admission settings**.

1. Choose **Open** or **Closed**.
2. If you want, add a date and time (Pakistan time):
   - **Closed** with an opening date: admissions open by themselves on that date. You can also
     add a closing date.
   - **Open** with a closing date: admissions close by themselves on that date.
3. Write the notices in English and Urdu. If you leave them empty, a standard sentence is shown.
4. Look at the **Preview** in both languages.
5. Press **Save** and confirm. The website changes straight away. There is no draft here.

Good to know:

- When closed, the form is hidden and nobody can send an application or document. Donations and
  messages keep working.
- After a date in the schedule, pages that are already open change within about a minute.
- If admissions close while a family is filling in the form, they see a message and their answers
  stay on the page, but they cannot send it.
- The entry test date and the fee are also changed here. The bank details are not: they come from
  **Payment details**.
- **Classes and test centres:** press **Add another** for a new one and write both names. Check
  the spelling before saving: the English name is saved in applications and cannot be changed or
  removed later. To stop using one, untick **Available**. Old applications do not change.
- Tick **Show the notice at the top of the home page too** if visitors should see it there.
- Every change is in the **Activity log**, with the old and new values. Automatic opening and
  closing is not listed there, but the dates you saved are.

### Admission form text

Open **Website content**, then **Admission page**. You can change the important information,
the labels, the error messages and the text after sending.

- The fee, classes, test centres and notices are in **Admission settings**, not here.
- The words on the printed form are under **Printed form**. Only your developer can change the
  affidavit.
- Bank and Easypaisa numbers come from **Payment details**. Keep the name "Easypaisa" there,
  because the form finds that wallet by its name.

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
