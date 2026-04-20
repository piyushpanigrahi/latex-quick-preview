(function(){
  var content = document.getElementById('content');
  var nav = document.getElementById('nav');
  var status = document.getElementById('status');
  var sidebar = document.getElementById('sidebar');
  var main = document.getElementById('main');
  var handle = document.getElementById('resize-handle');
  var imageMap = typeof IMAGE_MAP !== 'undefined' ? IMAGE_MAP : {};

  // Resize functionality
  var isResizing = false;
  handle.addEventListener('mousedown', function(e) {
    isResizing = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    e.preventDefault();
  });
  document.addEventListener('mousemove', function(e) {
    if (!isResizing) return;
    var newWidth = Math.min(Math.max(120, e.clientX), 500);
    sidebar.style.width = newWidth + 'px';
    main.style.marginLeft = newWidth + 'px';
    handle.style.left = newWidth + 'px';
  });
  document.addEventListener('mouseup', function() {
    isResizing = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  });

  // Figure counter
  var figureCount = 0;
  var tableCount = 0;

  function render(src, newImageMap) {
    if (newImageMap) imageMap = newImageMap;
    figureCount = 0;
    tableCount = 0;
    
    status.textContent = 'rendering...';
    var t0 = performance.now();

    // Extract document body
    var m = src.match(/\\begin\{document\}([\s\S]*)\\end\{document\}/);
    var body = m ? m[1] : src;

    // Preamble info
    var title = (src.match(/\\title\{([^}]*)\}/) || [])[1] || '';
    var author = (src.match(/\\author\{([^}]*)\}/) || [])[1] || '';
    var date = (src.match(/\\date\{([^}]*)\}/) || [])[1] || '';

    // Protect math
    var mathSlots = [];
    function protect(s) { return '\x00M' + (mathSlots.push(s)-1) + '\x00'; }

    // Display math environments
    ['equation','equation*','align','align*','gather','gather*'].forEach(function(env) {
      var esc = env.replace('*','\\*');
      var re = new RegExp('\\\\begin\\{' + esc + '\\}([\\s\\S]*?)\\\\end\\{' + esc + '\\}', 'g');
      body = body.replace(re, function(_, inner) {
        inner = inner.replace(/\\label\{[^}]*\}/g, '');
        return protect('\\[' + inner + '\\]');
      });
    });
    body = body.replace(/\\\[([\s\S]*?)\\\]/g, function(_,x) { return protect('\\['+x+'\\]'); });
    body = body.replace(/\$\$([\s\S]*?)\$\$/g, function(_,x) { return protect('$$'+x+'$$'); });
    body = body.replace(/\$([^\$\n]+?)\$/g, function(_,x) { return protect('$'+x+'$'); });

    // Figure environments
    body = body.replace(/\\begin\{figure\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{figure\}/g, function(_, inner) {
      figureCount++;
      var caption = '';
      var capMatch = inner.match(/\\caption\{([^}]*)\}/);
      if (capMatch) caption = capMatch[1];
      
      var imgHtml = '';
      var imgMatch = inner.match(/\\includegraphics(?:\[[^\]]*\])?\{([^}]+)\}/);
      if (imgMatch) {
        var imgPath = imgMatch[1];
        if (imageMap[imgPath]) {
          imgHtml = '<img src="' + imageMap[imgPath] + '" alt="' + imgPath + '">';
        } else {
          imgHtml = '<div class="figure-placeholder"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>' + imgPath + '</div>';
        }
      }
      
      return '<div class="figure">' + imgHtml + (caption ? '<div class="caption"><span class="caption-label">Figure ' + figureCount + ':</span> ' + caption + '</div>' : '') + '</div>';
    });

    // Table environments (floating)
    body = body.replace(/\\begin\{table\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{table\}/g, function(_, inner) {
      tableCount++;
      var caption = '';
      var capMatch = inner.match(/\\caption\{([^}]*)\}/);
      if (capMatch) caption = capMatch[1];
      
      // Remove caption from inner before processing tabular
      inner = inner.replace(/\\caption\{[^}]*\}/g, '');
      inner = inner.replace(/\\label\{[^}]*\}/g, '');
      inner = inner.replace(/\\centering/g, '');
      
      // Process tabular inside
      var tableHtml = inner;
      tableHtml = tableHtml.replace(/\\begin\{tabular\}\{[^}]*\}([\s\S]*?)\\end\{tabular\}/g, function(_,tinner) {
        tinner = tinner.replace(/\\hline|\\toprule|\\midrule|\\bottomrule/g,'').trim();
        var rows = tinner.split(/\\\\\s*/);
        var html = '<table>';
        for (var r=0; r<rows.length; r++) {
          if (!rows[r].trim()) continue;
          var cells = rows[r].split('&');
          html += '<tr>';
          for (var c=0; c<cells.length; c++) html += '<'+(r===0?'th':'td')+'>'+cells[c].trim()+'</'+(r===0?'th':'td')+'>';
          html += '</tr>';
        }
        return html+'</table>';
      });
      
      return '<div class="table-float">' + tableHtml + (caption ? '<div class="caption"><span class="caption-label">Table ' + tableCount + ':</span> ' + caption + '</div>' : '') + '</div>';
    });

    // Build TOC
    var toc = [];
    var secNum = [0,0,0];
    var secRe = /\\(section|subsection|subsubsection)(\*?)\{([^}]*)\}/g;
    var sm;
    while ((sm = secRe.exec(body)) !== null) {
      var lvl = sm[1]==='section'?0:sm[1]==='subsection'?1:2;
      var num = '';
      if (sm[2] !== '*') {
        if (lvl===0) { secNum[0]++; secNum[1]=0; secNum[2]=0; num=secNum[0]+'.'; }
        else if (lvl===1) { secNum[1]++; secNum[2]=0; num=secNum[0]+'.'+secNum[1]; }
        else { secNum[2]++; num=secNum[0]+'.'+secNum[1]+'.'+secNum[2]; }
      }
      toc.push({d:lvl, n:num, t:sm[3]});
    }

    if (toc.length > 0) {
      var h = '<ul>';
      for (var i=0; i<toc.length; i++) {
        h += '<li><a href="#sec-'+i+'" class="d'+toc[i].d+'">'+(toc[i].n?'<span style="opacity:0.5;margin-right:4px">'+toc[i].n+'</span>':'')+toc[i].t+'</a></li>';
      }
      nav.innerHTML = h + '</ul>';
    } else {
      nav.innerHTML = '<div id="nav-empty">No sections</div>';
    }

    body = body.replace(/\\tableofcontents/g, '');

    var si = 0;
    body = body.replace(/\\(section|subsection|subsubsection)(\*?)\{([^}]*)\}/g, function(_,lvl,star,t) {
      var tag = lvl==='section'?'h2':lvl==='subsection'?'h3':'h4';
      return '<'+tag+' id="sec-'+(si++)+'">'+t+'</'+tag+'>';
    });

    if (title) {
      body = body.replace(/\\maketitle/g, '<div class="title-block"><h1>'+title+'</h1>'+(author?'<div class="author">'+author+'</div>':'')+(date?'<div class="date">'+date+'</div>':'')+'</div>');
    } else {
      body = body.replace(/\\maketitle/g, '');
    }

    body = body.replace(/\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/g, '<div class="abstract"><b>Abstract.</b> $1</div>');

    ['theorem','lemma','proposition','definition','remark','example','proof'].forEach(function(e) {
      var re = new RegExp('\\\\begin\\{'+e+'\\}([\\s\\S]*?)\\\\end\\{'+e+'\\}', 'g');
      body = body.replace(re, '<div class="env"><span class="env-label">'+e.charAt(0).toUpperCase()+e.slice(1)+'.</span> $1</div>');
    });

    body = body.replace(/\\begin\{itemize\}([\s\S]*?)\\end\{itemize\}/g, function(_,x) {
      return '<ul>'+x.replace(/\\item\s*/g,'<li>')+'</ul>';
    });
    body = body.replace(/\\begin\{enumerate\}([\s\S]*?)\\end\{enumerate\}/g, function(_,x) {
      return '<ol>'+x.replace(/\\item\s*/g,'<li>')+'</ol>';
    });

    // Standalone tabular (not in table environment)
    body = body.replace(/\\begin\{tabular\}\{[^}]*\}([\s\S]*?)\\end\{tabular\}/g, function(_,inner) {
      inner = inner.replace(/\\hline|\\toprule|\\midrule|\\bottomrule/g,'').trim();
      var rows = inner.split(/\\\\\s*/);
      var html = '<table>';
      for (var r=0; r<rows.length; r++) {
        if (!rows[r].trim()) continue;
        var cells = rows[r].split('&');
        html += '<tr>';
        for (var c=0; c<cells.length; c++) html += '<'+(r===0?'th':'td')+'>'+cells[c].trim()+'</'+(r===0?'th':'td')+'>';
        html += '</tr>';
      }
      return html+'</table>';
    });

    var footnotes = [];
    body = body.replace(/\\footnote\{([^}]*)\}/g, function(_,txt) {
      footnotes.push(txt);
      return '<sup class="fnref"><a href="#fn-'+footnotes.length+'">'+footnotes.length+'</a></sup>';
    });

    body = body.replace(/\\textbf\{([^}]*)\}/g, '<strong>$1</strong>');
    body = body.replace(/\\textit\{([^}]*)\}/g, '<em>$1</em>');
    body = body.replace(/\\emph\{([^}]*)\}/g, '<em>$1</em>');
    body = body.replace(/\\texttt\{([^}]*)\}/g, '<code>$1</code>');
    body = body.replace(/\\href\{([^}]*)\}\{([^}]*)\}/g, '<a href="$1">$2</a>');
    body = body.replace(/\\url\{([^}]*)\}/g, '<a href="$1">$1</a>');

    body = body.replace(/\\(eq)?ref\{([^}]*)\}/g, '<span style="color:#888">($2)</span>');
    body = body.replace(/\\cite[pt]?\{([^}]*)\}/g, '<span style="color:#888">[$1]</span>');

    body = body.replace(/\\label\{[^}]*\}/g, '');
    body = body.replace(/\\includegraphics(?:\[[^\]]*\])?\{[^}]*\}/g, '');
    body = body.replace(/\\(noindent|centering|bigskip|medskip|smallskip|newpage|clearpage)\s*/g, '');
    body = body.replace(/---/g, '\u2014').replace(/--/g, '\u2013');
    body = body.replace(/``/g, '\u201c').replace(/''/g, '\u201d');
    body = body.replace(/\\\\(?![\[\{])/g, '<br>');
    body = body.replace(/\n\n+/g, '</p><p>');

    body = body.replace(/\x00M(\d+)\x00/g, function(_,i) { return mathSlots[parseInt(i)]; });

    var fnHtml = '';
    if (footnotes.length) {
      fnHtml = '<div class="footnotes"><ol>';
      for (var f=0; f<footnotes.length; f++) fnHtml += '<li id="fn-'+(f+1)+'">'+footnotes[f]+'</li>';
      fnHtml += '</ol></div>';
    }

    content.innerHTML = '<p>'+body+'</p>'+fnHtml;

    if (typeof renderMathInElement !== 'undefined') {
      renderMathInElement(content, {
        delimiters: [
          {left:'$$',right:'$$',display:true},
          {left:'\\[',right:'\\]',display:true},
          {left:'$',right:'$',display:false},
          {left:'\\(',right:'\\)',display:false}
        ],
        throwOnError: false
      });
    }

    status.textContent = Math.round(performance.now()-t0)+'ms';
    updateNav();
  }

  function updateNav() {
    var heads = content.querySelectorAll('h2,h3,h4');
    var links = nav.querySelectorAll('a');
    var cur = null;
    for (var i=0; i<heads.length; i++) {
      if (heads[i].getBoundingClientRect().top <= 80) cur = heads[i].id;
    }
    for (var j=0; j<links.length; j++) {
      links[j].classList.toggle('active', links[j].getAttribute('href') === '#'+cur);
    }
  }

  window.addEventListener('scroll', updateNav);

  function init() {
    if (typeof renderMathInElement !== 'undefined' && typeof INITIAL_SOURCE !== 'undefined') {
      render(INITIAL_SOURCE);
    } else {
      setTimeout(init, 50);
    }
  }
  init();

  window.addEventListener('message', function(e) {
    if (e.data && e.data.type === 'update') render(e.data.source, e.data.imageMap);
  });

  document.getElementById('theme').onchange = function() { document.body.className = this.value; };
  document.getElementById('font').onchange = function() { content.style.fontFamily = this.value; };
  document.getElementById('size').onchange = function() { content.style.fontSize = this.value; };
  document.getElementById('width').oninput = function() {
    var v = this.value.trim().toLowerCase();
    content.style.maxWidth = (v==='full'||v==='100%') ? '100%' : (parseInt(v)||800)+'px';
  };
})();
