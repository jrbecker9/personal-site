window.ACTIVITY = {
  id: 'coach-the-call',
  title: 'Coach the call',
  caller: 'Dana',
  intro: 'Now sit in the coach\'s chair. Another rep has taken Dana\'s call through the demo, and Dana has doubts. Listen for what you\'d coach.',
  parts: [
    ['Review.', 'Mark the lines you\'d coach, and leave the good ones alone.'],
    ['Ask for the sale.', 'Take over for the close.']
  ],
  note: 'The rep, Dana, and Fernhill Cycles are made up.',
  outro: 'Good coaching names what worked as well as what didn\'t. The rep handled the price well, then missed Dana saying yes.',
  steps: [
    {
      kind: 'review',
      task: 'Tap each line from the rep that you\'d coach, then check your notes.',
      lines: [
        { who: 'Dana', text: 'It looks good. It\'s more than I expected, though.' },
        { who: 'Rep', text: 'I understand. Price matters when you\'re running six shops.', why: 'It acknowledges the concern without getting defensive. That\'s "feel."' },
        { who: 'Dana', text: 'And we\'ve managed with spreadsheets this long.' },
        { who: 'Rep', text: 'With respect, spreadsheets are how you got into this mess.', coach: true, why: 'It argues with the buyer, and now Dana has to defend the spreadsheets.', better: '"A lot of shops felt that way. What would make spreadsheets stop being enough?"' },
        { who: 'Dana', text: 'Maybe. I\'d want to know it pays for itself.' },
        { who: 'Rep', text: 'Another six-shop group felt the same. They found it covered its cost in the first quarter, mostly from fewer missed shifts.', why: 'Felt, then found, with a number behind it.' },
        { who: 'Dana', text: 'Okay, that\'s useful.' },
        { who: 'Rep', text: 'How does it sound so far?', why: 'A trial close. It checks whether Dana is ready, with no pressure.' },
        { who: 'Dana', text: 'Good, actually. I can see us using it.' },
        { who: 'Rep', text: 'Perfect! Have a think about it, and I\'ll check in sometime next month.', coach: true, why: 'Dana just said yes. This was the moment to ask.', better: '"Should we start with the Elm Street shop on Monday?"' },
        { who: 'Dana', text: 'Oh. What would getting started look like?' },
        { who: 'Rep', text: 'One shop first, which takes about a week. And I can do 20% off if you sign today!', coach: true, why: 'The first half is right. But nobody asked for a discount, and the rush undoes the trust.', better: '"One shop first, which takes about a week. Does Monday work?"' }
      ],
      done: 'The reason is under each line, with a better version where the rep needed one.'
    },
    {
      kind: 'chat', label: 'Ask for the sale', ask: 'So you\'d set up one shop first?',
      task: 'Your turn. Ask for the sale.',
      options: [
        { say: 'Yes. Swaps get tracked, you hear about gaps early, and you get your Sundays back. Should we start with Elm Street on Monday?', ok: true,
          why: 'A summary close: Dana\'s own reasons, then a direct question with a date in it.' },
        { say: 'Yes, that\'s how it works. Any other questions?',
          heard: 'I guess I\'ll think about it.', why: 'It answers Dana but doesn\'t ask for anything.' },
        { say: 'Yes, but I\'d need an answer today to hold that price.',
          heard: 'Why the sudden rush?', why: 'Pressure at the end costs you the trust you built at the start.' }
      ]
    },
    {
      kind: 'chat', label: 'Let them answer', ask: 'Hmm.',
      task: 'Dana goes quiet. What do you do?',
      options: [
        { say: '(Say nothing, and let Dana think.)', ok: true, why: 'You asked a clear question. The silence belongs to Dana.', reply: 'Okay. Monday works.' },
        { say: 'Or we could do it later, if that\'s easier!', heard: 'Great, later it is.', why: 'You\'ve talked Dana out of a yes.' },
        { say: 'Let me go over the features one more time.', heard: 'I was about to agree.', why: 'Dana isn\'t missing information. Dana is deciding.' }
      ]
    }
  ]
};
