// ルーム作成
async function createRoom(name) {

    const code = String(
        crypto.getRandomValues(new Uint32Array(1))[0] % 900000 + 100000
    );

    const { data, error } = await db
        .from('rooms')
        .insert({
            name: name,
            code: code
        })
        .select()
        .single();

    if (error) {
        console.error('ルーム作成失敗:', error);
        throw error;
    }

    return data;
}


// コードでルームに参加
async function joinRoom(code) {

    const { data, error } = await db
        .from('rooms')
        .select('*')
        .eq('code', code)
        .maybeSingle();

    if (error) {
        console.error('ルーム検索失敗:', error);
        throw error;
    }

    if (!data) {
        throw new Error('ルームが見つかりませんでした');
    }

    return data;
}