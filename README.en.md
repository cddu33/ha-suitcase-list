<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/custom_components/suitcase_list/brand/icon.png" width="128" alt="Logo: a car trunk full of suitcases">

# Suitcase List for Home Assistant

**English** · [Français](https://github.com/cddu33/ha-suitcase-list/blob/main/README.md)

**What is in which suitcase, and what is left to pack?** Prepare your luggage together, from the Home Assistant menu. Everyone sees the same lists, and they stay on your server.

<p>
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/valises.png?v=0.5.0" width="200" alt="The suitcases, with what is left to pack">
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/affaires.png?v=0.5.0" width="200" alt="The items, with their suitcase">
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/rappels.png?v=0.5.0" width="200" alt="The reminders and the departure date">
<img src="https://raw.githubusercontent.com/cddu33/ha-suitcase-list/main/docs/images/coffre.png?v=0.5.0" width="200" alt="The numbered suitcases in the car trunk">
</p>

The screenshots are in French. The page is available in English, French, German, Spanish, Italian, Dutch, Polish and Portuguese.

## What you can do

- 🧳 **Pack**: each item has its quantity, its suitcase and its person. The page shows what is still missing.
- 🔎 **Find**: search for "Teddy bear" and you know which bag it is in.
- 🚗 **Load the car**: place your numbered suitcases on the drawing of the trunk, the car or the roof box, or on a photo of your trunk.
- 🔔 **Be reminded**: reminders arrive on your phones, for example "Fill the cooler", 15 minutes before you leave. Another one only rings if something is still to pack.
- 📋 **Import a list** you already have: paste its text (from Google Keep, for example) or open a `.txt` or `.csv` file.
- 👨‍👩‍👧 **Prepare together**: a change appears at once on the other phones. Add the persons you already created in Home Assistant in one tap, with their picture.
- 📶 **Carry on offline**: a page that is already open keeps your changes, and sends them when the connection is back.

Use the page in the Home Assistant app on a phone, or in a browser. No account or outside service is needed.

> **Coming next:** the to-do list. Details are in [the technical page](https://github.com/cddu33/ha-suitcase-list/blob/main/docs/plan.md) (in French).

<!-- ha-marketplace:exclude-start -->
## Install

You need Home Assistant **2026.10** or later. Make a backup first.

1. Add this repository to the Home Assistant Marketplace (to HACS before version 2026.11), then install "Suitcase List":

   [![Open in the Marketplace or in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=cddu33&repository=ha-suitcase-list&category=integration)

2. With HACS, restart Home Assistant. With the Marketplace, only if it asks you to.
3. Add the integration:

   [![Add the integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=suitcase_list)

"Suitcase List" then appears in the menu ("Valises" if Home Assistant is in French). The settings are optional. Restart Home Assistant after each update.

> **Did you have version 0.1?** The integration was then called "Valises" (`valise_tracker`). Remove it, then add "Suitcase List": what you had entered is not carried over.

<details>
<summary>If the buttons do not work, or without the Marketplace</summary>

- **In the Marketplace** (Home Assistant 2026.11 or later): **Settings → Marketplace**, then add the repository `https://github.com/cddu33/ha-suitcase-list`, type **Integration**. Home Assistant first asks you to connect a GitHub account.
- **In HACS** (Home Assistant 2026.10): menu ⋮ → **Custom repositories**, repository `https://github.com/cddu33/ha-suitcase-list`, type **Integration**. Then open "Suitcase List" and choose **Download**.
- **Without either**: copy the folder `custom_components/suitcase_list` of this repository into the `custom_components` folder of your configuration (create it if it does not exist).
- **To add the integration**: **Settings → Devices & services → Add integration → Suitcase List**.

</details>
<!-- ha-marketplace:exclude-end -->

## Reminders and notifications

In the page, tab **Reminders**: enter the departure date, then add reminders at a set time or before you leave.

Home Assistant sends them to the phones that have its app, even when the page is closed. Two buttons work without opening it:

- **Done**: the reminder is finished for everyone.
- **In 15 min**: it will ring again, on the same phones.

**Who is notified**: everyone, or only the persons of Home Assistant you choose in the reminder. A person is offered if they are linked to an account (**Settings → People**), and their phone must be signed in with that account. If none of the chosen persons has a linked phone or access to the list, everyone is notified.

**If something is missing**: each list starts with a reminder that checks the whole list 30 minutes before the departure. If something is still to pack, it rings and names it; if everything is packed, it does not ring. You can change its time or delete it. It needs a departure date. To add another one, turn on "Only if something is still to pack" in the reminder.

The time is that of Home Assistant. If Home Assistant was stopped at that moment, the reminder is sent when it is back, up to one hour late.

## Options

**Settings → Devices & services → Suitcase List**, then the gear:

| Option | Effect |
|---|---|
| Phones to notify | Those that receive the reminders. Empty: all of them |
| Name in the menu | Empty: "Valises" in French, "Suitcase List" in the other languages |
| Manage rights for each user | Off: everyone sees and changes the lists |
| Can edit | With rights on: these people see and change the lists |
| Can only read | With rights on: these people see the lists and receive the reminders, but change nothing |

## Several lists

You can have several lists, for example "Ski" and "Summer". Each one has its own suitcases, items, people, trunk and reminders. Tap the name of the list, at the top of the page, to open another one, or to create, rename, reset or delete one.

A list is open to everyone who has access to "Suitcase List", or only to the people you choose with "Who can open it": to read or to change it.

- Anyone who can make changes can create a list. Its creator and the administrators choose who opens it, and can reset or delete it.
- **Reset** empties a list for everyone, as if it were new; its name and access stay. The last list cannot be deleted, but it can be reset. This cannot be undone: export it first if you want to keep it.
- Administrators see all the lists.
- A list never gives more rights than the options of the integration.
- The other users do not see that a restricted list exists, and their phones do not receive its reminders.

## Sensors

| Sensor | Value |
|---|---|
| Remaining to pack | Number of pieces |
| Progress | In % |
| Departure | Date and time |

Each list has its sensors, except the restricted ones: all the users of Home Assistant can see the sensors. If you restrict a list, the history already recorded stays visible until Home Assistant deletes it.

Example of an automation: at 8 pm on the day before, say what is left. Check the names of the sensors and of the phone on your side.

```yaml
triggers:
  - trigger: time
    at: "20:00:00"
conditions:
  - condition: template
    value_template: >
      {% set departure = states('sensor.suitcase_list_departure') | as_datetime(none) %}
      {{ departure is not none
         and (departure | as_local).date() == (now() + timedelta(days=1)).date()
         and states('sensor.suitcase_list_remaining_to_pack') | int(0) > 0 }}
actions:
  - action: notify.mobile_app_my_phone
    data:
      title: Leaving tomorrow
      message: >
        {{ states('sensor.suitcase_list_remaining_to_pack') }} pieces are still to be packed.
```

## Import and export

In the page, menu ⋮ → **Import and export**.

**Export all data** creates a file with everything in the open list, including the photo, but not who the reminders notify. **Bring in an exported file** reads it back, here or in another Home Assistant, after a preview.

Your current lists stay, and doing it again creates no duplicates. A more recent export replaces what you had changed before it was made. If you already have a photo of the trunk, it is kept.

These files contain first names and are not encrypted: do not share them.

## Good to know

- **Who has access?** All the users of this Home Assistant see and change the same lists, unless you turn on the rights for each user. In that case, administrators can do everything, and a person you did not choose has no access: no lists, no export, no reminders. The page can still be in their menu, and the sensors stay visible to everyone.
- **Where is the data?** In the `.storage` folder of your configuration, so in the Home Assistant backups. Removing the integration keeps it.
- **And the photo of the trunk?** It is in a private folder of your configuration, `suitcase_list`, which is in the backups too. Only people with access to the list see it. The place where the photo was taken is never saved.
- **Without a connection**, a page that is already open still works, but it cannot be opened.
- **Two changes on the same line**: the most recent one wins.
- **A problem?** [Report it here](https://github.com/cddu33/ha-suitcase-list/issues), with the file from **Settings → Devices & services → Suitcase List → ⋮ → Download diagnostics**. Suitcase List only puts numbers in it, no name nor content of your lists; Home Assistant adds information about your installation.

## Development

```sh
scripts/setup_tests
scripts/test
```

The page is written in TypeScript with Lit, in `frontend/` (Node 22):

```sh
cd frontend
npm ci
npm run ci
```

The last command checks, tests and builds the page. Commit its result too, in `custom_components/suitcase_list/frontend`: this is what Home Assistant installs. Increase `PROTOCOL` on both sides if the commands change.
