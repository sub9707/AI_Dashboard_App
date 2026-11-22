import { Tiktoken } from "js-tiktoken/lite"
import type { TiktokenBPE, TiktokenEncoding } from "js-tiktoken";

type TokenPiece = {
    id: number;
    text: string;
    partial: boolean;
}

const tokenMap = new Map<TiktokenEncoding, Promise<Tiktoken>>();

const getTokenizer = async (name: TiktokenEncoding) => {
    const tokenInstance = tokenMap.get(name);
    if (tokenInstance) return tokenInstance;
    const encodingPromise = async (name: TiktokenEncoding) => {
        let ranks: TiktokenBPE;
        if (name === 'o200k_base') {
            ranks = (await import("js-tiktoken/ranks/o200k_base")).default
        }
        else if (name === 'cl100k_base') {
            ranks = (await import("js-tiktoken/ranks/cl100k_base")).default
        }

        else {
            throw new Error(`Invalid ranks name:${name}`)
        }
        const encoder = new Tiktoken(ranks);
        return encoder;
    }

    const encoded = encodingPromise(name).catch(
        (error) => {
            tokenMap.delete(name);
            throw error;
        }
    );
    tokenMap.set(name, encoded);
    return encoded
}

const tokenize = (enc: Tiktoken, text: string):TokenPiece[] => {
    const tokenIds = enc.encode(text);

    return tokenIds.map((id)=>{
        const decodedString = enc.decode([id]);
        return {
            id,
            text: decodedString,
            partial: decodedString.includes("\uFFFD")
        }
    });
}

const utf8Bytes = (text: string) => {
    return new TextEncoder().encode(text).length
}

const getTextLength = (text:string):number =>{
    return [...text].length;
} 

export { getTokenizer, tokenize, utf8Bytes,getTextLength, type TokenPiece }
