/* ==========================================================
   The LMS side of SCORM 1.2, for the demo course
   A small but proper run-time: it puts an API object on the window
   for activities to find, checks every call the way an LMS does, and
   keeps a record for each activity until the page is closed.

   LMS.launch(id)     get ready for an activity to start
   LMS.record(id)     what is known about it: status, score, time...
   LMS.onchange       called after every call, with the call itself
   ========================================================== */

window.LMS = (function () {
  'use strict';

  var ERRORS = {
    0: 'No error', 101: 'General exception', 201: 'Invalid argument', 301: 'Not initialized',
    401: 'Not implemented', 403: 'Element is read only', 404: 'Element is write only', 405: 'Incorrect data type'
  };

  /* What an activity may read and write, and what each value must look like */
  var NUMBER = /^(\d{1,2}(\.\d+)?|100(\.0+)?)?$/, SHORT = /^[\s\S]{0,255}$/, ID = /^\S{1,255}$/, TIME = /^\d{2}:[0-5]\d:[0-5]\d(\.\d{1,2})?$/;
  var MODEL = {
    'cmi.core.student_id': 'r', 'cmi.core.student_name': 'r', 'cmi.core.credit': 'r', 'cmi.core.entry': 'r',
    'cmi.core.total_time': 'r', 'cmi.core.lesson_mode': 'r', 'cmi.launch_data': 'r', 'cmi.interactions._count': 'r',
    'cmi.core.lesson_location': SHORT, 'cmi.suspend_data': /^[\s\S]{0,4096}$/,
    'cmi.core.lesson_status': /^(passed|completed|failed|incomplete|browsed|not attempted)$/,
    'cmi.core.score.raw': NUMBER, 'cmi.core.score.min': NUMBER, 'cmi.core.score.max': NUMBER,
    'cmi.core.session_time': /^\d{2,4}:[0-5]\d:[0-5]\d(\.\d{1,2})?$/, 'cmi.core.exit': /^(time-out|suspend|logout|)$/
  };
  var INTERACTION = {
    'id': ID, 'type': /^(true-false|choice|fill-in|matching|performance|sequencing|likert|numeric)$/, 'time': TIME,
    'student_response': SHORT, 'result': /^(correct|wrong|unanticipated|neutral|\d+(\.\d+)?)$/, 'latency': TIME,
    'weighting': /^-?\d+(\.\d+)?$/, 'correct_responses.0.pattern': SHORT
  };
  var WRITE_ONLY = { 'cmi.core.session_time': 1, 'cmi.core.exit': 1 };

  var records = {}, current = null, running = false, error = 0;
  var lms = { launch: launch, record: record, onchange: null };

  function record(id) {
    return records[id] || (records[id] = {
      id: id, calls: [], launches: 0, seconds: 0, answers: [],
      data: {
        'cmi.core.student_id': 'jlearner', 'cmi.core.student_name': 'Learner, Jordan', 'cmi.core.credit': 'credit',
        'cmi.core.entry': 'ab-initio', 'cmi.core.lesson_mode': 'normal', 'cmi.core.lesson_status': 'not attempted',
        'cmi.core.score.raw': '', 'cmi.core.score.min': '', 'cmi.core.score.max': '',
        'cmi.core.lesson_location': '', 'cmi.suspend_data': '', 'cmi.launch_data': ''
      }
    });
  }

  function launch(id) { current = record(id); running = false; error = 0; }

  function clock(s) {
    function two(n) { return (n < 10 ? '0' : '') + n; }
    return '00' + two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(Math.floor(s % 60));
  }

  function reply(call, args, value, code) {
    error = code || 0;
    var made = { call: call, args: args, value: value, error: error };
    if (current) current.calls.push(made);
    if (lms.onchange) lms.onchange(current, made);
    return value;
  }

  window.API = {
    LMSInitialize: function (arg) {
      if (!current || running) return reply('LMSInitialize', [], 'false', 101);
      if (arg !== '') return reply('LMSInitialize', [arg], 'false', 201);
      running = true;
      current.launches++;
      return reply('LMSInitialize', [], 'true');
    },

    LMSGetValue: function (name) {
      var data = current && current.data, m = /^cmi\.interactions\.\d+\./.test(name);
      if (!running) return reply('LMSGetValue', [name], '', 301);
      if (m || WRITE_ONLY[name]) return reply('LMSGetValue', [name], '', 404);
      if (!MODEL.hasOwnProperty(name)) return reply('LMSGetValue', [name], '', 401);
      if (name === 'cmi.interactions._count') return reply('LMSGetValue', [name], String(current.answers.length));
      if (name === 'cmi.core.total_time') return reply('LMSGetValue', [name], clock(current.seconds));
      return reply('LMSGetValue', [name], data[name]);
    },

    LMSSetValue: function (name, value) {
      value = String(value);
      var args = [name, value], m = /^cmi\.interactions\.(\d+)\.(.+)$/.exec(name);
      if (!running) return reply('LMSSetValue', args, 'false', 301);
      if (m) {
        var n = +m[1], rule = INTERACTION.hasOwnProperty(m[2]) && INTERACTION[m[2]];
        if (!rule) return reply('LMSSetValue', args, 'false', 401);
        if (n > current.answers.length) return reply('LMSSetValue', args, 'false', 201);
        if (!rule.test(value)) return reply('LMSSetValue', args, 'false', 405);
        (current.answers[n] || (current.answers[n] = {}))[m[2]] = value;
        return reply('LMSSetValue', args, 'true');
      }
      if (!MODEL.hasOwnProperty(name)) return reply('LMSSetValue', args, 'false', 401);
      if (MODEL[name] === 'r') return reply('LMSSetValue', args, 'false', 403);
      if (!MODEL[name].test(value)) return reply('LMSSetValue', args, 'false', 405);
      current.data[name] = value;
      return reply('LMSSetValue', args, 'true');
    },

    LMSCommit: function () {
      return running ? reply('LMSCommit', [], 'true') : reply('LMSCommit', [], 'false', 301);
    },

    LMSFinish: function () {
      if (!running) return reply('LMSFinish', [], 'false', 301);
      var data = current.data, t = (data['cmi.core.session_time'] || '0:0:0').split(':');
      current.seconds += t[0] * 3600 + t[1] * 60 + +t[2];
      data['cmi.core.entry'] = data['cmi.core.exit'] === 'suspend' ? 'resume' : '';
      delete data['cmi.core.session_time'];
      running = false;
      return reply('LMSFinish', [], 'true');
    },

    LMSGetLastError: function () { return String(error); },
    LMSGetErrorString: function (code) { return ERRORS[code] || ''; },
    LMSGetDiagnostic: function (code) { return ERRORS[code || error] || ''; }
  };

  return lms;
})();
