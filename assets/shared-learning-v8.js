// Learn basics reuses the exact same single-topic lesson as Python Training and the DSA map.
// Grouped DSA-map nodes remain responsible only for comparing related topics.
(()=>{
  const categoryToLevel3={
    'Arrays / Loops':'Array patterns','Lists':'Array patterns','Traversal':'Array patterns',
    'Two Pointers':'Two pointers','Hash Map':'Hash map & set','Hash Set':'Hash map & set',
    'Stack':'Stack','Queue':'Queue','Linked List':'Linked list','Heap':'Heap / priority queue',
    'Graphs':'Graph representation','Trees / DFS':'Binary tree','Binary Search':'Binary search',
    'Sliding Window':'Sliding window','Recursion':'Recursion & backtracking','1-D DP':'Dynamic programming'
  };
  const stringLesson={t:'String',tip:'A <b>string</b> is an ordered sequence of characters. Python strings support indexing and slicing but are immutable, so operations that appear to change a string create a new string.',ex:"s = 'hello'\nprint(s[0])    # h\nprint(s[-1])   # o\nprint(s[1:4])  # ell"};
  const btn=document.getElementById('learnBtn'),box=document.getElementById('learnBox');
  if(!btn||!box)return;
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  // Generic concept examples deliberately use a different task from the exercise.
  const scanningLessons={
    find_max:{t:'Compare values',tip:'Keep a candidate value and replace it when a comparison succeeds. Initialize from a real element, not zero.',ex:"candidate = -4\nif -2 > candidate:\n    candidate = -2"},
    find_min:{t:'Compare values',tip:'The comparison direction determines whether a smaller or larger candidate wins. Negative values are valid.',ex:"print(3 < 7)  # True\nprint(-8 < -2)  # True"},
    find_max_index:{t:'Index and value',tip:'An index is a position, not the value stored there. Use indexing or enumerate to inspect both.',ex:"for i, x in enumerate([4, 9, 2]):\n    print(i, x)"},
    find_min_index:{t:'Index and value',tip:'Compare values at two positions. Strict comparisons keep the earlier position when values tie.',ex:"a = [4, 4, 7]\nprint(a[0] < a[1])  # False"},
    prefix_min:{t:'Running state',tip:'A running state summarizes the prefix already visited. Update it as each element arrives.',ex:"total = 0\nfor x in [3, 2, 4]:\n    total += x\n    print(total)"},
    prefix_max:{t:'Running state',tip:'A running state summarizes the prefix already visited. A prefix includes the current element.',ex:"total = 0\nfor x in [3, 2, 4]:\n    total += x\n    print(total)"},
    max_difference_unordered:{t:'Extrema and difference',tip:'An extreme is a smallest or largest value. A difference is subtraction. Check whether the problem restricts the order of positions.',ex:"a, b = 4, 9\nprint(b - a)"},
    max_difference_ordered:{t:'Ordered pairs and running state',tip:'An ordered pair requires the first index to precede the second. A running state can summarize earlier elements without revisiting them.',ex:"a = [4, 9, 2]\nfor j in range(len(a)):\n    print(a[:j], a[j])"}
  };
  const moreCategories={'Arrays / Scanning':'Array patterns','Intervals':'Array patterns','Greedy':'Greedy','Graphs / BFS':'Graph representation','Trees / BFS':'Binary tree','Backtracking':'Recursion & backtracking','Dynamic Programming':'Dynamic programming','2-D DP':'Dynamic programming','Sorting':'Array patterns','Prefix Sum':'Array patterns','Prefix Sums':'Array patterns','Strings / Two Pointers':'Two pointers'};
  const fallback=x=>({t:x.category||'Problem foundations',tip:'Identify the input and output, then trace a small example by hand. Review the prerequisite concepts below before choosing an algorithm.',ex:'',fallback:true});
  const sharedLesson=x=>{
    if(scanningLessons[x.fn])return scanningLessons[x.fn];
    if(x.category==='Strings')return stringLesson;
    const title=categoryToLevel3[x.category]||moreCategories[x.category];
    return (window.DSA_LEVEL3||[]).find(item=>item.t===title)||fallback(x);
  };
  btn.onclick=()=>{
    if(box.classList.contains('show')){box.classList.remove('show');box.innerHTML='';return;}
    const x=qs[idx],lesson=sharedLesson(x);
    const prereqs=(x.deps||[]).map(i=>qs[i]).filter(Boolean).map(q=>{const l=sharedLesson(q);return '<details><summary>'+esc(displayTitle(qs.indexOf(q)))+'</summary><div>'+l.tip+'</div>'+(l.ex?'<pre class="dsCode">'+esc(l.ex)+'</pre>':'')+'</details>'}).join('');
    window.foundationState.get(exerciseId(idx)).usedHelp=true;
    box.classList.add('show');
    box.innerHTML=lesson
      ? '<b>Learn basics · '+esc(lesson.t)+'</b><div class="sharedLearn"><div class="dsTeachOne">'+lesson.tip+'</div><pre class="dsCode">'+esc(lesson.ex)+'</pre></div>'
      : '<b>Learn basics</b><div class="status">This topic does not have a shared lesson yet.</div>';
    if(prereqs)box.insertAdjacentHTML('beforeend','<div class="sharedLearn"><b>Prerequisite concepts</b>'+prereqs+'</div>');
    if(typeof renderLessonVisual==='function')renderLessonVisual(box);
    renderProgress();
  };
})();