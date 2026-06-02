exports.handler = async function(event) {
  try {
    if (event.httpMethod !== 'POST') return {statusCode:405, body:JSON.stringify({error:'Method not allowed'})};
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return {statusCode:400, body:JSON.stringify({error:'OPENAI_API_KEY가 없습니다.'})};
    const body = JSON.parse(event.body || '{}');
    const d = body.data || {};
    let task = body.type === 'lyrics' ? '완성형 한국어 가사 작성' : body.type === 'package' ? '한영 유튜브 패키지 작성' : '가사 영상 스토리보드 작성';
    const prompt = `${task}\n제목:${d.title}\n장르:${d.genre}\n메시지:${d.message}\n사건:${d.event}\n분위기:${d.mood}\n${body.avoidance||''}`;
    const res = await fetch('https://api.openai.com/v1/responses', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${apiKey}`},
      body: JSON.stringify({model: body.model || 'gpt-4.1-mini', input: prompt, max_output_tokens: 5000})
    });
    const json = await res.json();
    if(!res.ok) return {statusCode:res.status, body:JSON.stringify({error:json.error?.message||'OpenAI error'})};
    return {statusCode:200, body:JSON.stringify({text:json.output_text || ''})};
  } catch(e) { return {statusCode:500, body:JSON.stringify({error:e.message})}; }
};