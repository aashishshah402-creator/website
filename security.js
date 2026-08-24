/**
 * =================================================================
 *           KENNEBIS.HEMP - SITE SECURITY & CODE SHIELD v4.0
 *   DevTools Detection & Code-Hiding Protection | SEO Compatible
 *   (c) Kennebis.hemp - All Rights Reserved
 * =================================================================
 */
;(function(W, D) {
  'use strict';

  /* 0. SEO CRAWLER WHITELIST - Allow search bots for indexing */
  var ua = (navigator.userAgent || '').toLowerCase();
  if (/googlebot|bingbot|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebot|ia_archiver|crawler|spider|bot\b/i.test(ua)) {
    return;
  }

  /* 1. CONSOLE SANITIZATION & SUPPRESSION LAYER */
  var noop = function() {};
  var consoleMethods = ['log', 'warn', 'error', 'info', 'debug', 'table', 'dir', 'dirxml', 'trace', 'group', 'groupCollapsed', 'groupEnd', 'time', 'timeEnd', 'profile'];
  
  // Mute console output so sensitive logs/errors are never visible in DevTools
  if (W.console) {
    for (var i = 0; i < consoleMethods.length; i++) {
      try {
        W.console[consoleMethods[i]] = noop;
      } catch (e) {}
    }
  }

  /* 2. HELPERS */
  function ael(el, ev, fn, cap) {
    if (el && el.addEventListener) {
      el.addEventListener(ev, fn, cap || false);
    }
  }

  function prevent(e) {
    if (e) {
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      e.returnValue = false;
    }
    return false;
  }

  /* 3. DEVTOOLS & INSPECT CODE-HIDING STATE */
  var dtOpen = false;
  var backupBodyHTML = null;
  var freezeInterval = null;

  function hidePageContent() {
    if (dtOpen) return;
    dtOpen = true;

    // Backup current DOM structure before hiding
    if (D.body && !backupBodyHTML) {
      backupBodyHTML = D.body.innerHTML;
    }

    // Completely wipe DOM body to hide code, DOM nodes, and sensitive content from inspector
    if (D.body) {
      D.body.innerHTML = 
        '<div id="__ks_shield_overlay" style="' +
          'position:fixed;top:0;left:0;width:100vw;height:100vh;' +
          'z-index:2147483647;background:#060f06;color:#ffffff;' +
          'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
          'font-family:\'Montserrat\',-apple-system,BlinkMacSystemFont,sans-serif;' +
          'text-align:center;padding:2rem;box-sizing:border-box;' +
        '">' +
          '<div style="font-size:3.5rem;margin-bottom:1rem;line-height:1;">🔒</div>' +
          '<h2 style="font-size:1.8rem;font-weight:900;color:#7da870;margin:0 0 0.8rem 0;letter-spacing:-0.5px;">' +
            'Security Protection Active' +
          '</h2>' +
          '<p style="font-size:0.95rem;color:rgba(255,255,255,0.75);max-width:480px;line-height:1.7;margin:0 0 1.5rem 0;">' +
            'Developer mode & inspect options have been detected. All source code, page elements, and sensitive data have been protected.' +
          '</p>' +
          '<div style="' +
            'background:rgba(125,168,112,0.12);border:1px solid rgba(125,168,112,0.3);' +
            'border-radius:12px;padding:0.9rem 1.6rem;font-size:0.88rem;color:#b8d4b0;font-weight:600;' +
          '">' +
            'Close Inspect / Developer Tools to continue browsing.' +
          '</div>' +
        '</div>';
    }

    // Freeze DevTools execution loop if inspect is active
    if (!freezeInterval) {
      freezeInterval = setInterval(function() {
        try {
          (function() { return function(a) {}.constructor('debugger')(); })();
        } catch (e) {}
      }, 100);
    }
  }

  function restorePageContent() {
    if (!dtOpen) return;
    dtOpen = false;

    if (freezeInterval) {
      clearInterval(freezeInterval);
      freezeInterval = null;
    }

    if (backupBodyHTML && D.body) {
      D.body.innerHTML = backupBodyHTML;
      backupBodyHTML = null;
    }
    W.location.reload();
  }

  /* 4. MULTI-VECTOR DEVTOOLS DETECTION */

  // Vector 1: Window outer/inner size difference (Docked DevTools)
  function checkSize() {
    var wd = W.outerWidth - W.innerWidth;
    var hd = W.outerHeight - W.innerHeight;
    if (wd > 140 || hd > 140) {
      hidePageContent();
    } else if (dtOpen && wd <= 140 && hd <= 140) {
      restorePageContent();
    }
  }

  // Vector 2: Debugger execution latency (Undocked / Detached DevTools)
  function checkDbg() {
    var t1 = performance.now();
    // eslint-disable-next-line no-debugger
    debugger;
    var t2 = performance.now();
    if (t2 - t1 > 80) {
      hidePageContent();
    }
  }

  // Vector 3: Console getter evaluation tricks
  (function initGetterTricks() {
    try {
      var re = /./;
      re.toString = function() {
        hidePageContent();
        return '';
      };

      var element = D.createElement('div');
      Object.defineProperty(element, 'id', {
        get: function() {
          hidePageContent();
          return '';
        }
      });
    } catch (e) {}
  })();

  /* 5. INTERVAL CHECKS & LISTENERS */
  setInterval(function() {
    checkSize();
    checkDbg();
  }, 1000);

  ael(W, 'resize', function() {
    setTimeout(checkSize, 150);
  });

  /* 6. CONTEXT MENU & RIGHT-CLICK BLOCKING */
  // Prevent right-click so "Inspect", "Inspect Element", and "View Source" context options cannot be opened
  ael(D, 'contextmenu', function(e) {
    return prevent(e);
  }, true);

  /* 7. KEYBOARD SHORTCUT & INSPECT BLOCKING */
  ael(D, 'keydown', function(e) {
    var k = e.key || '';
    var code = e.code || '';
    var keyCode = e.keyCode || e.which;
    var ctrl = e.ctrlKey || e.metaKey; // Handles Ctrl (Win/Linux) and Cmd (Mac)
    var alt = e.altKey;
    var shift = e.shiftKey;

    // F12 key
    if (k === 'F12' || keyCode === 123) {
      return prevent(e);
    }

    // Inspect / Console / Element Selector shortcuts:
    // Ctrl+Shift+I / Cmd+Option+I
    // Ctrl+Shift+J / Cmd+Option+J
    // Ctrl+Shift+C / Cmd+Option+C
    // Ctrl+Shift+K / Cmd+Option+K (Firefox)
    // Ctrl+Shift+E / Cmd+Option+E (Network)
    // Ctrl+Shift+M / Cmd+Option+M (Device mode)
    if (ctrl && (shift || alt)) {
      if (/^Key[IJCKEU]$/i.test(code) || /^[ijckeu]$/i.test(k)) {
        hidePageContent();
        return prevent(e);
      }
    }

    // View Source: Ctrl+U / Cmd+U
    // Save Page: Ctrl+S / Cmd+S
    // Print Page: Ctrl+P / Cmd+P
    if (ctrl && (/^Key[USP]$/i.test(code) || /^[usp]$/i.test(k))) {
      return prevent(e);
    }
  }, true);

  /* 8. DRAG-START & SELECTION PROTECTION */
  ael(D, 'dragstart', function(e) {
    return prevent(e);
  }, true);

  /* 9. IFRAME & CLICKJACKING PROTECTION */
  if (W.self !== W.top) {
    try {
      W.top.location.href = W.self.location.href;
    } catch (e) {
      if (D.body) D.body.style.display = 'none';
    }
  }

})(window, document);
