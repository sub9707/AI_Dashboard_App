const requireEnv = (name:string) =>{
    if(!name) throw new Error('환경변수명을 입력하세요.');

    const envValue = process.env[name];
    if(envValue) return envValue;
    else{
        throw new Error(`${name} 환경변수가 없습니다.`);
    }
}

export {requireEnv}