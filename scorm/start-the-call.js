window.ACTIVITY = {
  id: 'start-the-call',
  title: 'Start the call',
  caller: 'Dana',
  intro: 'You sell Tandem, a scheduling app for shops. Dana Whitlock runs operations at Fernhill Cycles and downloaded your guide yesterday. Earn the conversation.',
  parts: [
    ['Open.', 'Say who you are and why you\'re calling.'],
    ['Connect.', 'Use what you know about Dana\'s business.'],
    ['Match their pace.', 'Listen to how they answer, then follow.']
  ],
  note: 'Dana, Tandem, and Fernhill Cycles are made up.',
  outro: 'A good opening is short, specific to the buyer, and ends with them talking.',
  steps: [
    {
      kind: 'chat', label: 'Open the call', ask: 'Fernhill Cycles, this is Dana.',
      task: 'Dana picks up. What do you say?',
      options: [
        { say: 'Hi Dana, it\'s Sam from Tandem. You downloaded our scheduling guide yesterday. Is this an okay time for two minutes?', ok: true,
          why: 'You said who you are and why you\'re calling, then asked before taking their time.', reply: 'Oh, hi Sam. Two minutes is fine. I\'m between shops.' },
        { say: 'Hi Dana! How are you today? How\'s the weather over there?',
          heard: 'Who is this, and what are they selling?', why: 'It\'s friendly, but it hides the reason for the call. Small talk lands once they know who you are.' },
        { say: 'Hi Dana, Tandem is the fastest-growing scheduling app in retail, and I\'d love to book you a demo.',
          heard: 'Here comes the pitch.', why: 'It\'s all about Tandem. You haven\'t earned a demo yet.' }
      ]
    },
    {
      kind: 'chat', label: 'Find common ground',
      task: 'Find some common ground.',
      options: [
        { say: 'Thanks. I saw you opened two new shops this spring. How has that changed your week?', ok: true,
          why: 'It\'s about Dana\'s business and nobody else\'s, and it ends with an open question.', reply: 'Honestly? I spend Sundays doing schedules. Six shops, six spreadsheets.' },
        { say: 'Thanks. We work with lots of retailers just like you.',
          heard: 'They don\'t know a thing about us.', why: '"Just like you" could be said to anyone. Name something only Dana would recognize.' },
        { say: 'Thanks. So tell me, what does Fernhill Cycles do?',
          heard: 'You called me. Didn\'t you look?', why: 'Open questions are good, but not ones their website answers.' }
      ]
    },
    {
      kind: 'chat', label: 'Match their pace',
      task: 'Dana keeps it short. Match their pace.',
      options: [
        { say: 'Six spreadsheets, every Sunday. What takes the longest?', ok: true,
          why: 'It\'s as short as Dana\'s answer, plays back their own words, and asks for more.', reply: 'Swaps. Someone\'s always swapping, and I\'m always the last to know.' },
        { say: 'I completely understand, and you know, that reminds me of a customer we had a few years ago who had almost the same setup, and what they told us was...',
          heard: 'I said two minutes.', why: 'A long story talks over a buyer who is moving quickly.' },
        { say: 'Tandem fixes all of that. Should I send over a contract?',
          heard: 'I\'ve told them one thing and they\'re already closing.', why: 'You know there\'s a problem, but not yet how much it matters.' }
      ]
    },
    {
      kind: 'chat', label: 'Move into discovery',
      task: 'You have Dana\'s attention. Where do you take it?',
      options: [
        { say: 'That sounds frustrating. Can I ask a few questions about how swaps work today, so we both know if I can help?', ok: true,
          why: 'It shows you listened and asks permission to dig deeper. That\'s discovery, and it\'s the next lesson.', reply: 'Sure, go ahead.' },
        { say: 'Swaps are easy in Tandem. Let me walk you through all the features.',
          heard: 'So this is a demo now?', why: 'You\'d be showing answers before you understand the question.' },
        { say: 'Got it. What\'s your budget?',
          heard: 'That was quick.', why: 'Budget matters later. Right now it tells Dana you\'ve stopped listening.' }
      ]
    }
  ]
};
