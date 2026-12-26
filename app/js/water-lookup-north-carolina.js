const selectedBrowseIds=new Set();
    const browseRecords=JSON.parse(document.getElementById("water-lookup-north-carolina").textContent);
    const filterState=document.getElementById("filterState"),filterRiver=document.getElementById("filterRiver"),filterYear=document.getElementById("filterYear"),filterMatrix=document.getElementById("filterMatrix"),filterUnit=document.getElementById("filterUnit"),recordList=document.getElementById("recordList"),recordCount=document.getElementById("recordCount");
    const searchInput=document.getElementById("query");
    const filterSite=document.getElementById("filterSite");
    const filterResultType=document.getElementById("filterResultType"),filterEvidence=document.getElementById("filterEvidence");
    const uniqueSorted=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b));
    // The watershed record spans Maryland and Washington, D.C.; its site-level state is not specified in the current summary.
    const marylandWaterBodies=["Patapsco River","Magothy River","Rhode River","Corsica River","Potomac River","Patuxent River","Anacostia River watershed"];
    const northCarolinaRivers=["Allen Creek","Broad River","Cape Fear River","Catawba River","Chowan River","Cullasaja River","Deep River","French Broad River","Green River","Haw River","Hiwassee River","Little Tennessee River","Lumber River","Meherrin River","Neuse River","New River (coastal)","New River (mountain)","Nolichucky River","Northeast Cape Fear River","Pamlico River","Pigeon River","Richland Creek","Roanoke River","Rocky River","Shallotte River","South Fork Catawba River","South River","South Yadkin River","Tar River","Trent River","Tuckasegee River","Uwharrie River","Waccamaw River","Watauga River","White Oak River","Yadkin River"];
    const virginiaRivers=["Appomattox River", "Ararat River", "Banister River", "Big Moccasin Creek", "Big Otter River", "Blackwater River (Chowan Basin)", "Blackwater River (Roanoke Basin)", "Buffalo River", "Bullpasture River", "Calfpasture River", "Catoctin Creek", "Chickahominy River", "Chincoteague River", "Clinch River", "Corrotoman River", "Cowpasture River", "Cranesnest River", "Dan River", "Dry River", "Elizabeth River", "Falling River", "Four Mile Run", "Goose Creek (Potomac Basin)", "Great Wicomico River", "Guest River", "Hardware River", "Hazel River", "Hughes River", "Jackson River", "James River", "Jordan River", "Lafayette River", "Levisa Fork", "Little Calfpasture River", "Little Nottoway River", "Little River (Clinch Basin)", "Little River (New River Basin)", "Little River (York Basin)", "Little Wicomico River", "Lynch River", "Machipongo River", "Massaponax River", "Mattaponi River", "Maury River", "McClure River", "Mechums River", "Meherrin River", "Middle Fork Holston River", "Middle Meherrin River", "Middle River (Shenandoah Basin)", "Moormans River", "Nansemond River", "New River", "Newfound River", "Ni River", "North Anna River", "North Fork Holston River", "North Fork Rivanna River", "North Fork Shenandoah River", "North Fork Thornton River", "North Landing River", "North Mayo River", "North Meherrin River", "North River (Shenandoah Basin)", "Northwest River", "Nottoway River", "Occoquan River", "Pamunkey River", "Pedlar River", "Piankatank River", "Pigg River", "Piney River (James Basin)", "Po River", "Pocomoke River", "Potomac River", "Pound River", "Powell River", "Rapidan River", "Rappahannock River", "Rivanna River", "Roach River", "Roanoke River", "Robinson River", "Rockfish River", "Russell Fork", "Sandy River", "Shenandoah River", "South Anna River", "South Fork Holston River", "South Fork Rivanna River", "South Fork Shenandoah River", "South Mayo River", "South Meherrin River", "South River (Shenandoah Basin)", "Stinking River", "Stroubles Creek", "Thornton River", "Toms Creek", "Tug Fork", "Tye River", "Walker Creek (New River Basin)", "Ware River", "Whitetop Laurel Creek", "York River"];
    function listedWaterBodies(){return filterState.value==="Virginia"?uniqueSorted([...virginiaRivers,...stateRecords().map(r=>r.river)]):filterState.value==="North Carolina"?northCarolinaRivers:uniqueSorted(stateRecords().map(r=>r.river))}
    function stateRecords(){return browseRecords}
    function normalizedSearch(text){return String(text).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
    function searchMatches(r){const terms=normalizedSearch(searchInput.value).split(/\s+/).filter(Boolean),haystack=normalizedSearch([r.river,r.site,r.state].join(" "));return terms.every(term=>haystack.includes(term))}
    function updateSearchOptions(){
      const suggestions=new Map();for(const r of stateRecords()){for(const name of [r.river,r.site]){if(!suggestions.has(name))suggestions.set(name,new Set());suggestions.get(name).add(r.state)}}
      document.getElementById("waterwayOptions").innerHTML=[...suggestions].map(([name,states])=>'<option value="'+esc(name)+'" label="'+esc([...states].join(" / "))+'"></option>').join("");
      document.getElementById("searchScope").textContent=filterState.value?"Searching records in "+filterState.value+". Other active filters also apply.":"Searching all available states. Select a state to narrow the search. Other active filters also apply.";
    }
    function updateSiteOptions(){
      const matching=stateRecords().filter(r=>!filterRiver.value||r.river===filterRiver.value);
      filterSite.replaceChildren(new Option("All available sites / scopes",""));
      for(const site of uniqueSorted(matching.map(r=>r.site))){const option=new Option(site.length>110?site.slice(0,107)+"…":site,site);option.title=site;filterSite.add(option)}
      filterSite.disabled=!matching.length;
    }
    function updateState(render=true){
      for(const filter of [filterYear,filterMatrix,filterUnit,filterResultType,filterEvidence])filter.value="";
      filterRiver.replaceChildren(new Option(filterState.value && !["Maryland","North Carolina","Virginia","Washington, D.C."].includes(filterState.value) ? "No river list available yet" : "All water bodies", ""));
      for(const value of uniqueSorted(listedWaterBodies())){const matching=stateRecords().filter(r=>r.river===value);const tag=matching.some(r=>r.resultType==="concentration")?"concentration available":matching.length?(matching.every(r=>r.source.startsWith("Research status"))?"research pending":"study details only"):"not added yet";filterRiver.add(new Option(value+" · "+tag,value));}
      filterRiver.disabled=!!filterState.value && !["Maryland","North Carolina","Virginia","Washington, D.C."].includes(filterState.value);
      updateSiteOptions();
      updateSearchOptions();
      document.getElementById("vaStudySummary").hidden=filterState.value!=="Virginia";
      document.getElementById("mdStudySummary").hidden=filterState.value!=="Maryland";
      document.getElementById("regionalNotice").textContent=filterState.value==="Maryland"?"Maryland and Chesapeake Bay study context":filterState.value==="North Carolina"?"North Carolina study context":filterState.value==="Virginia"?"Virginia study context":filterState.value==="Washington, D.C."?"Washington, D.C. study context":filterState.value?"A research summary has not been added for this state yet.":"Choose a state above to view its research context.";
      document.getElementById("studyMapPanel").hidden=filterState.value!=="Maryland";
      document.getElementById("mapAvailability").hidden=!filterState.value||filterState.value==="Maryland";
      document.getElementById("ncSource").hidden=filterState.value!=="North Carolina";
      document.getElementById("ncStudySummary").hidden=filterState.value!=="North Carolina";
      const dcSummary=document.getElementById("dcStudySummary");if(dcSummary)dcSummary.hidden=filterState.value!=="Washington, D.C.";
      document.getElementById("stateNotice").textContent=filterState.value==="Maryland" ? "Maryland: water bodies with existing study records are listed. The Anacostia watershed record covers Maryland and Washington, D.C.; see the source for individual sites." : filterState.value==="North Carolina" ? "Choose a North Carolina river. Some records summarize watersheds, including tributaries; other rivers are still being researched." : filterState.value==="Virginia" ? "Virginia: major rivers and selected tributaries are listed. Four Mile Run has a published mixed-water concentration range. Lafayette River has a conference-study reference; its concentration is not verified. York River and James River have oyster-tissue records, separate from water data. James River has a seven-park watershed summary and two separate mainstem park records (2022 sampling). Holliday Lake and the sampled Pocahontas State Park lake have separate lake records. New River has measured water records at Kentland Farm and Radford Municipal Park. Stroubles Creek and Toms Creek have separate 2023 water and sediment measurements. Elizabeth River has a published suspected-piece abundance with size and identification limitations. Occoquan River has a student conference study lead pending source verification. Potomac, Rappahannock and Roanoke have additional study records or research leads. Shenandoah and Dan have research-status entries with no verified microplastic concentration. Clinch, Powell, South Fork Holston and Rivanna have research-status entries; Appomattox has an unverified university project report. Pamunkey and Mattaponi have monitoring-framework records; Chickahominy has a planned biota project; Nansemond has related facility research only; Blackwater (Chowan Basin) has a research-gap entry. Jackson, Maury, Meherrin, Nottoway and Piankatank have research-gap entries without verified concentrations. Other rivers are being researched." : filterState.value==="Washington, D.C." ? "Existing Washington, D.C. records are shown; the Anacostia watershed summary also covers Maryland." : filterState.value ? "The river list and study records for "+filterState.value+" have not been added yet." : "Select Maryland to browse its available study water bodies. Other states will be added one at a time.";
      document.querySelector(".map-card").hidden=!!filterState.value && filterState.value!=="Maryland";
      document.querySelector(".explorer-layout").style.gridTemplateColumns=filterState.value && filterState.value!=="Maryland"?"minmax(0,1fr)":"";
      if(render)renderBrowseRecords();
    }
    for(const value of uniqueSorted(browseRecords.map(r=>r.evidence)))filterEvidence.add(new Option(value,value));
    for(const value of uniqueSorted(browseRecords.flatMap(r=>r.years))){const option=document.createElement("option");option.value=value;option.textContent=value;filterYear.append(option)}
    for(const value of uniqueSorted(browseRecords.map(r=>r.unit))){const option=document.createElement("option");option.value=value;option.textContent=value;filterUnit.append(option)}
    function visibleBrowseRecords(){return stateRecords().filter(r=>searchMatches(r)&&(!filterRiver.value||r.river===filterRiver.value)&&(!filterSite.value||r.site===filterSite.value)&&(!filterYear.value||(filterYear.value==="unknown"?r.years.length===0:r.years.includes(filterYear.value)))&&(!filterMatrix.value||r.matrix===filterMatrix.value)&&(!filterUnit.value||r.unit===filterUnit.value)&&(!filterResultType.value||r.resultType===filterResultType.value)&&(!filterEvidence.value||r.evidence===filterEvidence.value))}
    function methodsText(methods){return [methods.samplingVolume,methods.sizeRange,methods.identification,methods.qualityChecks].join(" ")}
    const downloadCsv=document.getElementById("downloadCsv"),downloadSelectedCsv=document.getElementById("downloadSelectedCsv"),downloadSelectedRis=document.getElementById("downloadSelectedRis"),selectionStatus=document.getElementById("selectionStatus"),selectVisible=document.getElementById("selectVisible");
    function renderExactSamplingLocations(){const box=document.getElementById("exactSamplingLocations"),points=[...new Map(browseRecords.filter(r=>Number.isFinite(Number(r.latitude))&&Number.isFinite(Number(r.longitude))&&r.coordinateSource).map(r=>[r.latitude+","+r.longitude,r])).values()];if(!points.length){box.innerHTML="<b>Exact sample points:</b> no coordinates are published in the linked record summaries.";return}box.innerHTML="<b>Exact sample points published by studies</b>"+points.map(r=>'<div class="exact-location">'+esc(r.river)+" · "+esc(r.latitude)+", "+esc(r.longitude)+" · "+esc(r.coordinateSource)+' · <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat='+encodeURIComponent(r.latitude)+'&mlon='+encodeURIComponent(r.longitude)+'#map=15/'+encodeURIComponent(r.latitude)+'/'+encodeURIComponent(r.longitude)+'">Open point on map</a></div>').join("")}
    function renderSelectedComparison(){
      const panel=document.getElementById("selectedComparison");
      const records=browseRecords.filter(r=>selectedBrowseIds.has(r.id));
      if(records.length<2||records.length>5){panel.textContent="Select two to five records to compare.";return;}
      const unavailable=v=>!String(v??"").trim()||/not stated|not reported|not specified|unknown|unavailable|not applicable|not provided|not recorded|^n\/a$/i.test(String(v));
      const dimensions=[ ["Sample type",r=>r.matrix],["Reporting unit",r=>r.unit],["Result and statistic",r=>r.metric],["Particle size range",r=>r.methods.sizeRange],["Sampling method",r=>r.method],["Sampling volume or mass",r=>r.methods.samplingVolume],["Identification method",r=>r.methods.identification],["Quality checks",r=>r.methods.qualityChecks] ];
      const rows=dimensions.map(([label,get])=>{const values=records.map(get);return {label,values,status:values.some(unavailable)?"Check source":values.every(v=>String(v).trim()===String(values[0]).trim())?"Same recorded detail":"Different recorded details"};});
      const measured=records.every(r=>r.resultType==="concentration");
      const matching=rows.every(r=>r.status==="Same recorded detail");
      const verdict=!measured?"Not all records are concentration or abundance measurements. Quantitative comparison is blocked.":!matching?"Different or missing measurement details. Quantitative comparison is blocked; review original values.":"Recorded details match. Verify source methods, statistic, sampling dates and site scope before quantitative interpretation.";
      const row=(label,values,status="")=>`<tr><th scope="row">${esc(label)}</th>${values.map(v=>`<td>${esc(v||"Not recorded")}</td>`).join("")}<td>${esc(status)}</td></tr>`;
      panel.innerHTML=`<p><strong>${esc(verdict)}</strong></p><p>Original reported values only; matching metadata does not establish scientific equivalence.</p><div style="overflow-x:auto"><table class="record-meta"><thead><tr><th scope="col">Detail</th>${records.map(r=>`<th scope="col">${esc(r.river)} · ${esc(r.site)}</th>`).join("")}<th scope="col">Comparison</th></tr></thead><tbody>${row("Reported value",records.map(r=>r.value))}${rows.map(r=>row(r.label,r.values,r.status)).join("")}${row("Sampling period",records.map(r=>r.period))}${row("Reference",records.map(r=>r.citation))}</tbody></table></div>`;
    }
    const comparisonLauncher=document.getElementById("openSelectedComparison"),comparisonDialog=document.getElementById("comparisonDialog"),closeComparisonButton=document.getElementById("closeSelectedComparison");
    function closeSelectedComparisonDialog(){comparisonDialog.hidden=true;comparisonLauncher.focus()}
    comparisonLauncher.addEventListener("click",()=>{if(selectedBrowseIds.size<2||selectedBrowseIds.size>5)return;comparisonDialog.hidden=false;closeComparisonButton.focus()});
    closeComparisonButton.addEventListener("click",closeSelectedComparisonDialog);
    comparisonDialog.addEventListener("click",event=>{if(event.target===comparisonDialog)closeSelectedComparisonDialog()});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!comparisonDialog.hidden)closeSelectedComparisonDialog()});
    function updateSelectionControls(){renderSelectedComparison();const visible=visibleBrowseRecords(),selected=selectedBrowseIds.size;comparisonLauncher.hidden=selected<2||selected>5;comparisonLauncher.textContent="Compare selected ("+selected+")";selectionStatus.textContent=selected+" / 5 records selected · "+(selected===5?"Limit reached; deselect a record to add another. ":selected<2?"Select at least two to compare. ":"Ready to review. ")+visible.length+" currently visible (selection may include filtered records)";downloadSelectedCsv.disabled=!selected;downloadSelectedRis.disabled=!selected;document.getElementById("clearSelectedRecords").disabled=!selected;recordList.querySelectorAll("[data-record-id]").forEach(box=>{box.checked=selectedBrowseIds.has(Number(box.dataset.recordId));box.disabled=selected>=5&&!box.checked;});selectVisible.checked=visible.length>0&&visible.every(r=>selectedBrowseIds.has(r.id));selectVisible.indeterminate=visible.some(r=>selectedBrowseIds.has(r.id))&&!selectVisible.checked;}
    function renderCoverage(){
      const names=listedWaterBodies();
      const rows=names.map(name=>{const matching=stateRecords().filter(r=>r.river===name),c=matching.filter(r=>r.resultType==="concentration").length;return [name,c,matching.length-c]});
      const withConcentrations=rows.filter(r=>r[1]>0).length;
      document.getElementById("coverageStatus").innerHTML='<p class="record-meta">'+esc(filterState.value||"All available regions")+': '+withConcentrations+' of '+names.length+' listed water bodies have concentration or surface-abundance records. This is app coverage, not a complete river inventory or evidence of absence. Watershed and tributary records may appear under their parent river; read each scope.</p>'+ (rows.length?'<div style="overflow-x:auto"><table class="record-meta" style="width:100%;text-align:left"><thead><tr><th>Listed water body</th><th>Concentration / abundance records</th><th>Other records</th></tr></thead><tbody>'+rows.map(([name,c,d])=>'<tr><td>'+esc(name)+'</td><td>'+c+'</td><td>'+d+(c+d===0?' · not added yet':'')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="record-meta">No river list has been added for this state yet.</p>');
    }
    function renderComparison(){
      const measured=visibleBrowseRecords().filter(r=>r.resultType==="concentration");
      const selector=document.getElementById("compareMetric"),previous=selector.value;
      const keys=uniqueSorted(measured.map(r=>JSON.stringify([r.matrix,r.unit])));
      selector.replaceChildren(...keys.map(key=>{const [matrix,unit]=JSON.parse(key);return new Option(matrix+" · "+unit,key)}));
      if(keys.includes(previous))selector.value=previous;
      selector.disabled=!keys.length;
      document.getElementById("comparisonScope").textContent="Showing "+(filterState.value||"all available states")+(filterRiver.value?" · "+filterRiver.value:"")+". Uses the same active search and filters as the study results above.";
      const box=document.getElementById("compareChart");
      if(!keys.length){box.innerHTML='<div class="filter-empty">No concentration or abundance records match this state and the active filters. Other study details are not displayed as concentrations.</div>';return}
      const rows=measured.filter(r=>JSON.stringify([r.matrix,r.unit])===selector.value);
      box.innerHTML='<p class="record-meta">'+rows.length+' record'+(rows.length===1?' — one record is available; a comparison needs additional compatible records.':'s — each row retains its own study scope and statistic.')+'</p><div style="overflow-x:auto"><table class="record-meta" style="width:100%;text-align:left;border-collapse:collapse"><thead><tr><th>Water body / state</th><th>Reported value</th><th>Result and method</th><th>Site / scope</th><th>Source</th></tr></thead><tbody>'+rows.map(r=>'<tr><td style="padding:10px 8px;border-top:1px solid var(--line)">'+esc(r.river)+'<br>'+esc(r.state)+'</td><td style="padding:10px 8px;border-top:1px solid var(--line)"><b>'+esc(r.value)+'</b></td><td style="padding:10px 8px;border-top:1px solid var(--line)">'+esc(r.metric)+'<br>'+esc(r.method)+'<br>'+esc(r.period)+'</td><td style="padding:10px 8px;border-top:1px solid var(--line)">'+esc(r.site)+'</td><td style="padding:10px 8px;border-top:1px solid var(--line)">'+esc(r.evidence)+'<br>'+r.links.map(([label,url])=>'<a target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(label)+'</a>').join('<br>')+'</td></tr>').join('')+'</tbody></table></div>';
    }
    function metadataCoverage(r){
      const documented=value=>typeof value==='string'&&value.trim()!==''&&!/(not stated|not specified|not reported|not available|not recorded|not provided|unknown|not documented|not applicable|^n\/a$)/i.test(value);
      const fields=[r.period,r.matrix,r.unit,r.method,r.methods?.sizeRange,r.methods?.identification,r.methods?.qualityChecks,Array.isArray(r.links)&&r.links.some(link=>link?.[1])];
      const count=fields.filter((value,index)=>index===7?value:documented(value)).length;
      const level=count>=6?'detailed':count>=3?'partial':'limited';
      const label=level==='detailed'?'Detailed':level==='partial'?'Partial':'Limited';
      return `<span class="metadata-badge metadata-${level}" aria-label="Metadata coverage: ${label.toLowerCase()}, ${count} of 8 fields documented" title="${count} of 8 listed metadata fields are documented in this app">${label} · ${count}/8</span>`;
    }
    function shortSourceCitation(r){
      const citation=r.citation||r.source||"Study source";
      const author=(citation.split(",")[0]||"Study source").trim().replace(/\s+[A-Z]{1,3}\.?$/i,"");
      const year=(citation.match(/\b(?:19|20)\d{2}\b/)||[])[0];
      return author+(year?" ("+year+")":"");
    }
    function primarySourceLink(r){
      return (r.links||[]).find(([label])=>/paper record/i.test(label))||(r.links||[]).find(([label])=>/doi/i.test(label))||(r.links||[])[0];
    }
    function renderStudyTable(title, items){
      const columns = ['Select', 'Water body / study region', 'Sampling date or period', 'Metadata coverage', 'Sample type', 'Reported result', 'Unit', 'Source and details'];
      const sourceGroups=new Map();
      items.forEach(r=>{const key=r.citation||r.source||String(r.id);if(!sourceGroups.has(key))sourceGroups.set(key,[]);sourceGroups.get(key).push(r)});
      const sharedGroups=[...sourceGroups.values()].filter(records=>records.length>1).map(records=>{
        const usage=new Map();
        records.forEach(r=>(r.links||[]).forEach(link=>{const [label,url]=link;const item=usage.get(url)||{label,url,count:0};item.count++;usage.set(url,item)}));
        const primary=primarySourceLink(records[0]);
        return {records,links:[...usage.values()].filter(link=>link.url&&link.count>1),primaryUrl:primary?.[1]};
      }).filter(group=>group.links.some(link=>link.url!==group.primaryUrl));
      const sharedUrls=new Set(sharedGroups.flatMap(group=>group.links.filter(link=>link.url!==group.primaryUrl).map(link=>link.url)));
      const sharedSources=sharedGroups.length?`<div class="shared-source-block"><b>Shared study sources</b><p>These links apply to the matching records below and are listed once.</p>${sharedGroups.map(group=>{
        const rivers=[...new Set(group.records.map(r=>r.river))];
        const relatedLinks=group.links.filter(link=>link.url!==group.primaryUrl);
        return `<div class="shared-source-group"><b>${esc(shortSourceCitation(group.records[0]))} · ${esc(rivers.join(", "))}</b><div>${relatedLinks.map(link=>`<a href="${esc(link.url)}" target="_blank" rel="noopener">${esc(link.label)}</a>`).join(' · ')}</div></div>`;
      }).join('')}</div>`:"";

      const rows = items.map(r=>{
        const unitSuffix = ' '+r.unit;
        const result = r.unit && r.value.endsWith(unitSuffix) ? r.value.slice(0,-unitSuffix.length) : r.value;
        const [samplingPeriod,...dateNotes] = r.period.split('; ');
        const publicationNote = dateNotes.find(note=>/^(?:(?:thesis|study|abstract) )?published\b|^reported\b|^conference (?:poster|abstract)\b/i.test(note));
        const citationYear = r.source.match(/\(((?:19|20)\d{2})\)/)?.[1]
          ?? r.source.match(/\. ((?:19|20)\d{2});/)?.[1];
        const publication = publicationNote || citationYear || 'See source for publication date';
        const sampling = [samplingPeriod,...dateNotes.filter(note=>note!==publicationNote)].join('; ');
        const coordinates = r.latitude!=null && r.longitude!=null
          ? 'Published coordinates: '+esc(r.latitude)+', '+esc(r.longitude)+(r.coordinateSource?' · '+esc(r.coordinateSource):'')
          : 'Coordinates: not recorded in this app; consult the original study.';
        const primary=primarySourceLink(r);
        const links = (r.links||[]).filter(([,url])=>!sharedUrls.has(url)&&url!==primary?.[1]).map(([label,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`).join(' · ');
        return `<tr>
          <td><input type="checkbox" data-record-id="${esc(r.id)}" aria-label="Include ${esc(r.river)} — ${esc(r.matrix)} — ${esc(r.metric)} for comparison or export" ${selectedBrowseIds.has(r.id)?'checked':''}></td>
          <th scope="row">${esc(r.river)}<br><span class="record-meta">${esc(r.state)}</span></th>
          <td>${esc(sampling)}</td>
          <td>${metadataCoverage(r)}</td>
          <td>${esc(r.matrix||"Not stated")}</td>
          <td><b>${esc(result)}</b><br><span class="record-meta">${esc(r.metric)}</span></td>
          <td>${esc(r.unit)}</td>
          <td>${primary?`<a href="${esc(primary[1])}" target="_blank" rel="noopener">${esc(shortSourceCitation(r))}</a>`:esc(shortSourceCitation(r))}${links?`<br>${links}`:""}
            <details class="record-methods">
              <summary>Study details</summary>
              <div class="record-meta"><b>${esc(r.resultLabel)}</b> · ${esc(r.evidence)}<br>
              <b>Sample type:</b> ${esc(r.matrix)}<br>
              <b>Publication or release:</b> ${esc(publication)}<br>
              <b>Site and scope:</b> ${esc(r.site)}<br>
              <b>Method:</b> ${esc(r.method)}<br>
              <b>Sampling volume / mass:</b> ${esc(r.methods.samplingVolume)}<br>
              <b>Particle size:</b> ${esc(r.methods.sizeRange)}<br>
              <b>Identification:</b> ${esc(r.methods.identification)}<br>
              <b>Quality checks:</b> ${esc(r.methods.qualityChecks)}<br>
              <b>Study:</b> ${esc(r.source)}<br>
              <b>Source links:</b> ${links || (r.links?.length ? "Shared links listed above." : "No source link recorded")}<br>
              <b>Full reference:</b> ${primary?`<a href="${esc(primary[1])}" target="_blank" rel="noopener">${esc(r.citation)}</a>`:esc(r.citation)}<br>
              ${coordinates}</div>
            </details>
          </td>
        </tr>`;
      }).join('');
      return `${sharedSources}<div class="study-results-scroll" tabindex="0" role="region" aria-label="${esc(title)}">
        <table class="study-results-table">
          <caption>${esc(title)}</caption>
          <thead><tr>${columns.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    }
    function renderBrowseRecords(){saveBrowseFilters();const found=visibleBrowseRecords();renderCoverage();renderComparison();const measured=found.filter(r=>r.resultType==="concentration").length;recordCount.textContent=measured+" concentration / abundance records · "+(found.length-measured)+" other records";downloadCsv.disabled=!found.length;if(!found.length){recordList.innerHTML='<div class="filter-empty">'+(filterState.value==="Virginia" && filterRiver.value && !stateRecords().some(r=>r.river===filterRiver.value) ? 'No verified microplastic data added yet for this river. This does not mean the river is free of microplastics.' : searchInput.value.trim() ? 'No matching records have been added yet for this search and active filters. Try another name or clear the filters; this does not indicate an absence of microplastics.' : filterState.value==="North Carolina" ? 'No records match the selected river and filters. A study record may not have been added yet.' : filterState.value && !["Maryland","Virginia","Washington, D.C."].includes(filterState.value) ? 'River lists and study records for this state have not been added yet.' : 'No records match these filters. Try a different year, sample type, or unit.')+'</div>';updateSelectionControls();return}const grouped=[['concentration','Concentrations and surface abundance'],['study','Other study details — not concentrations'],['other','Other particle measurements']];recordList.innerHTML=grouped.map(([kind,title])=>{const items=found.filter(r=>r.resultType===kind);return items.length ? renderStudyTable(title, items) : '';}).join('');recordList.querySelectorAll('[data-record-id]').forEach(box=>box.addEventListener('change',()=>{const id=Number(box.dataset.recordId);if(box.checked){if(selectedBrowseIds.size<5)selectedBrowseIds.add(id);else box.checked=false;}else selectedBrowseIds.delete(id);updateSelectionControls()}));updateSelectionControls()}
    function csvCell(value){return '"'+String(value??"").replace(/"/g,'""')+'"'}
    function downloadBlob(filename,content,type){const blob=new Blob(["\uFEFF"+content],{type}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
    function exportCsv(found,filename){const headers=["Water body","State / study region","Result type","Evidence source type","Study site/scope","Sampling period","Sampling year(s)","Sample type","Metric","Reported value","Unit","Method","Sampling volume or mass","Particle size range","Identification method","Quality checks","Latitude","Longitude","Coordinate source","Full reference","Source links"],rows=[headers,...found.map(r=>[r.river,r.state,r.resultLabel,r.evidence,r.site,r.period,r.years.length?r.years.join("; "):"Not stated in current summary",r.matrix,r.metric,r.value,r.unit,r.method,r.methods.samplingVolume,r.methods.sizeRange,r.methods.identification,r.methods.qualityChecks,r.latitude??"",r.longitude??"",r.coordinateSource||"",r.citation,r.links.map(a=>a[0]+": "+a[1]).join(" | ")])].map(row=>row.map(csvCell).join(","));downloadBlob(filename,rows.join("\r\n"),"text/csv;charset=utf-8")}
    function exportRis(found){const ris=found.map(r=>["TY  - GEN","TI  - "+r.river+" — "+r.metric,"N1  - "+r.citation,"N1  - Result type: "+r.resultLabel,"N1  - Evidence source: "+r.evidence,"N1  - Sample type: "+r.matrix,"N1  - Scope: "+r.site,...r.links.flatMap(a=>["UR  - "+a[1],"N1  - "+a[0]]),...(r.latitude!=null&&r.longitude!=null?["N1  - Published coordinates: "+r.latitude+", "+r.longitude+(r.coordinateSource?" ("+r.coordinateSource+")":"")]:[]),"ER  - "].join("\r\n")).join("\r\n\r\n");downloadBlob("microplastics-selected-records.ris",ris,"application/x-research-info-systems;charset=utf-8")}
    document.getElementById("compareMetric").addEventListener("change",renderComparison);
    function showComparison(){
      requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById("compareTitle").scrollIntoView({behavior:"smooth",block:"start"})));
    }
    filterState.addEventListener("change",()=>updateState());
    filterRiver.addEventListener("change",()=>{updateSiteOptions();renderBrowseRecords();if(filterRiver.value)showComparison()});
    filterSite.addEventListener("change",()=>{renderBrowseRecords();if(filterSite.value)showFilteredResults()});
    [filterYear,filterMatrix,filterUnit,filterResultType,filterEvidence].forEach(select=>select.addEventListener("change",renderBrowseRecords));
    document.getElementById("clearSelectedRecords").addEventListener("click",()=>{selectedBrowseIds.clear();renderBrowseRecords()});
    selectVisible.addEventListener("change",()=>{for(const r of visibleBrowseRecords()){if(selectVisible.checked){if(selectedBrowseIds.size<5)selectedBrowseIds.add(r.id);}else selectedBrowseIds.delete(r.id)}renderBrowseRecords()});
    document.querySelectorAll(".map-marker").forEach(marker=>{const choose=()=>{if(filterState.value==="Maryland" && marker.dataset.mapWaterbody==="Nash Run"){return}filterRiver.value=marker.dataset.mapWaterbody;updateSiteOptions();renderBrowseRecords();document.getElementById("explorerTitle").scrollIntoView({behavior:"smooth",block:"start"})};marker.addEventListener("click",choose);marker.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();choose()}})});
    downloadCsv.addEventListener("click",()=>exportCsv(visibleBrowseRecords(),"microplastics-filtered-records.csv"));
    downloadSelectedCsv.addEventListener("click",()=>exportCsv(browseRecords.filter(r=>selectedBrowseIds.has(r.id)),"microplastics-selected-records.csv"));
    downloadSelectedRis.addEventListener("click",()=>exportRis(browseRecords.filter(r=>selectedBrowseIds.has(r.id))));
    filterState.value="North Carolina";
    renderExactSamplingLocations();
    const shareableFilters=[
      ["state",filterState],["waterBody",filterRiver],["year",filterYear],["sampleType",filterMatrix]
    ];
    function saveBrowseFilters(){
      const url=new URL(location.href);
      for(const [key,filter] of shareableFilters){
        if(filter.value)url.searchParams.set(key,filter.value);
        else url.searchParams.delete(key);
      }
      if(url.href!==location.href && location.protocol!=="file:")history.replaceState(history.state,"",url);
    }
    const sharedParams=new URLSearchParams(location.search);
    function restoreFilter(key,filter){
      const value=sharedParams.get(key);
      if(Array.from(filter.options).some(option=>option.value===value))filter.value=value;
    }
    restoreFilter("state",filterState);
    updateState(false);
    for(const [key,filter] of shareableFilters.slice(1))restoreFilter(key,filter);
    updateSiteOptions();
    renderBrowseRecords();
    function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
    const finderTab=document.getElementById("findRecordsTab"),measurementsTab=document.getElementById("measurementsTab");
    const finderPanel=document.getElementById("recordFinderPanel"),measurementPanel=document.getElementById("measurementPanel");
    function activateRecordTab(showMeasurements){
      finderTab.setAttribute("aria-selected",String(!showMeasurements));finderTab.tabIndex=showMeasurements?-1:0;
      measurementsTab.setAttribute("aria-selected",String(showMeasurements));measurementsTab.tabIndex=showMeasurements?0:-1;
      finderPanel.hidden=showMeasurements;measurementPanel.hidden=!showMeasurements;
    }
    function showFilteredResults(){
      activateRecordTab(true);
      requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById("recordCount").scrollIntoView({behavior:"smooth",block:"center"})));
    }
    finderTab.addEventListener("click",()=>activateRecordTab(false));
    measurementsTab.addEventListener("click",()=>activateRecordTab(true));
    document.querySelectorAll('a[href="#recordList"]').forEach(link=>link.addEventListener("click",()=>activateRecordTab(true)));
    [finderTab,measurementsTab].forEach((tab,index)=>tab.addEventListener("keydown",event=>{
      if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();const next=index===0?measurementsTab:finderTab;next.focus();next.click();}
    }));
    document.getElementById("searchForm").addEventListener("submit",event=>{
      event.preventDefault();
      // A new name search keeps the state scope and clears stale refinements.
      for(const filter of [filterRiver,filterSite,filterYear,filterMatrix,filterUnit,filterResultType,filterEvidence])filter.value="";
      updateSiteOptions();renderBrowseRecords();
      showFilteredResults();
    });
    searchInput.addEventListener("input",renderBrowseRecords);
    document.getElementById("clearSearch").addEventListener("click",()=>{searchInput.value="";renderBrowseRecords();searchInput.focus()});
    const chatForm=document.getElementById("chatForm"),chatQuestion=document.getElementById("chatQuestion"),chatLog=document.getElementById("chatLog"),chatSend=document.getElementById("chatSend");

    const chatPanel=document.getElementById("researchChatPanel"),chatLauncher=document.getElementById("openResearchChat"),chatCloser=document.getElementById("closeResearchChat");
    function setChatPanelOpen(open,focus=false){
      chatPanel.hidden=!open;chatLauncher.hidden=open;chatLauncher.setAttribute("aria-expanded",String(open));
      document.body.classList.toggle("chat-panel-open",open);
      if(focus)(open?document.getElementById("chatQuestion"):chatLauncher).focus();
    }
    chatLauncher.addEventListener("click",()=>setChatPanelOpen(true,true));
    chatCloser.addEventListener("click",()=>setChatPanelOpen(false,true));
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!chatPanel.hidden&&chatPanel.contains(document.activeElement)){setChatPanelOpen(false,true)}});
    setChatPanelOpen(false);
    chatLauncher.hidden = true;

    const chatHistory=[];
    const chatScopeNote=document.createElement("p");chatScopeNote.className="chat-hint";chatScopeNote.textContent="Answers use this state’s study records and the active search and filters. Clear filters to broaden the evidence. Exact cited lookups work without an API key; optional AI explanations require the local server setup.";chatForm.before(chatScopeNote);
    function addChatMessage(role,text,sources=[]){const item=document.createElement("div");item.className="chat-message "+role;item.textContent=text;if(sources.length){const links=document.createElement("div");links.className="chat-sources";const heading=document.createElement("strong");heading.textContent="Sources";links.append(heading);for(const source of sources){const a=document.createElement("a");a.href=source.url;a.target="_blank";a.rel="noopener";a.textContent=source.id+" · "+source.label;links.append(a)}item.append(links)}else if(role==="assistant"&&!item.classList.contains("loading")){const note=document.createElement("div");note.className="chat-sources";note.textContent="No study source was cited for this reply.";item.append(note)}chatLog.append(item);chatLog.scrollTop=chatLog.scrollHeight;return item}
    chatForm.addEventListener("submit",async e=>{e.preventDefault();const question=chatQuestion.value.trim();if(!question)return;addChatMessage("user",question);chatHistory.push({role:"user",content:question});chatQuestion.value="";chatSend.disabled=true;const loading=addChatMessage("assistant loading","Checking the research records…");try{const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,state:filterState.value,filters:{river:filterRiver.value,site:filterSite.value,year:filterYear.value,matrix:filterMatrix.value,unit:filterUnit.value,resultType:filterResultType.value,evidence:filterEvidence.value,search:searchInput.value},history:chatHistory.slice(-6)})});const payload=await response.json().catch(()=>({}));if(!response.ok)throw new Error(payload.error||"The assistant could not respond.");loading.remove();addChatMessage("assistant",payload.answer,payload.sources||[]);chatHistory.push({role:"assistant",content:payload.answer})}catch(error){loading.textContent=error.message||"Could not connect to the research assistant. Start the local app server and try again."}finally{chatSend.disabled=false;chatQuestion.focus()}});
