window.ACTIVITY = {
  id: 'find-the-need',
  title: 'Find the need',
  caller: 'Dana',
  intro: 'Dana has agreed to a few questions. Pick the ones that get a real answer, then listen for what the problem costs.',
  parts: [
    ['Ask.', 'Sort six questions by the answer they\'d get.'],
    ['Listen.', 'Find the part of Dana\'s answer that matters most.'],
    ['Confirm.', 'Play it back before you suggest anything.']
  ],
  note: 'Dana and Fernhill Cycles are made up.',
  outro: 'Open questions find the problem. Asking what it costs shows you whether it\'s worth solving.',
  steps: [
    {
      kind: 'sort', groups: ['Opens them up', 'Gets a yes or no'],
      task: 'Which questions get Dana talking?',
      rows: [
        { text: 'How do you build the schedule today?', in: 0, why: 'Dana has to walk you through it, step by step.' },
        { text: 'What happens when two people swap a shift?', in: 0, why: 'It asks for a story, and stories have details in them.' },
        { text: 'What does it cost you when a shift isn\'t covered?', in: 0, why: 'It moves from the problem to its impact.' },
        { text: 'Are you happy with your spreadsheets?', in: 1, why: '"They\'re fine." Now you\'ve learned nothing.' },
        { text: 'Do you do the schedules on Sundays?', in: 1, why: 'Good for checking a detail, not for finding one out.' },
        { text: 'Would you like to save time?', in: 1, why: 'Everyone says yes, so the answer tells you nothing.' }
      ],
      done: 'Questions that start with "how" and "what" ask for a story. The others can be answered in one word.'
    },
    {
      kind: 'spot', label: 'Hear what it costs',
      task: 'Dana answers. Tap the part that shows what the problem costs.',
      segments: [
        { text: 'We\'ve got six shops now,' },
        { text: 'and I do all the schedules myself.' },
        { text: 'Last month a swap got missed,' },
        { text: 'so we couldn\'t open the Elm Street shop until noon.', hit: true }
      ],
      why: 'A shop that couldn\'t open is the impact. Everything before it is how they got there.',
      miss: 'That\'s part of the story. Look for what went wrong for the business.'
    },
    {
      kind: 'chat', label: 'Confirm what you heard', ask: 'Last month a swap got missed, so we couldn\'t open the Elm Street shop until noon.',
      task: 'Confirm what you heard.',
      options: [
        { say: 'So the real issue is that a missed swap can close a shop, and you find out too late to fix it. Is that right?', ok: true,
          why: 'You put it in your own words and let Dana correct you.', reply: 'Yes. That\'s exactly it.' },
        { say: 'So what you need is a better calendar.',
          heard: 'That isn\'t what I said.', why: 'That\'s a solution, not what you heard. Confirm the problem first.' },
        { say: 'Right, right. Can I show you the dashboard?',
          heard: 'They weren\'t listening.', why: 'Dana just told you what matters most, and you walked past it.' }
      ]
    }
  ]
};
