import React, { createContext, useState } from 'react';

export const dataContext = createContext();

export const user = {
    data: null,
    mime_type: null,
    imgUrl: null
};

export const prevUser = {
    data: null,
    mime_type: null,
    prompt: null,
    imgUrl: null
};

const UserContext = ({ children }) => {
    const [startRes, setStartRes] = useState(false);
    const [popUp, setPopUp] = useState(false);
    const [input, setInput] = useState("");
    const [feature, setFeature] = useState("chat");
    const [prevInput, setPrevInput] = useState("");
    const [showResult, setShowResult] = useState("");
    const [prevFeature, setPrevFeature] = useState("chat");
    const [genImgUrl, setGenImgUrl] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [loading, setLoading] = useState(false)
    const [copiedCode, setCopiedCode] = useState(null);

    const value = {
        startRes,
        setStartRes,
        popUp,
        setPopUp,
        input,
        setInput,
        feature,
        setFeature,
        prevInput,
        setPrevInput,
        showResult,
        setShowResult,
        prevFeature,
        setPrevFeature,
        genImgUrl,
        setGenImgUrl,
        isGenerating,
        setIsGenerating,
        loading, setLoading,
        copiedCode, setCopiedCode
    };

    return (
        <dataContext.Provider value={value}>
            {children}
        </dataContext.Provider>
    );
};

export default UserContext;