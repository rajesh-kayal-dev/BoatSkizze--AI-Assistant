import React, { useContext, useState, useEffect, useRef } from 'react';
import "../App.css";
import { RiImageAiLine, RiSailboatLine } from "react-icons/ri";
import { BiSolidImageAdd } from "react-icons/bi";
import { BsChatRight } from "react-icons/bs";
import { FaPlus, FaArrowUpLong, FaRobot } from "react-icons/fa6";
import { dataContext, prevUser, user } from '../context/UserContext';
import Chat from './Chat';
import { generateResponse } from '../gemini';
import { query } from '../huggingFace';

const Home = () => {
    const {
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
        loading, setLoading
    } = useContext(dataContext);

    const [inputPlaceholder, setInputPlaceholder] = useState("Ask something...");
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const fileInputRef = useRef(null);

    //NEW: Reference to the input element
    const inputRef = useRef(null);

    //NEW: State for managing input box height
    const [inputHeight, setInputHeight] = useState('auto'); // Start with auto height.
    const [isScrolling, setIsScrolling] = useState(false);  // Control the scroll bar.

    const handleGenerateImg = async () => {
        setIsGenerating(true);
        setShowResult(""); // Clear any previous results
        try {
            const result = await query(input);
            setGenImgUrl(result);
            setIsGenerating(false);
        } catch (error) {
            console.error("Error generating image:", error);
            setShowResult("Failed to generate image. Please try again.");
            setIsGenerating(false);
        }
    }

    useEffect(() => {
        if (feature === "chat") {
            setInputPlaceholder("Ask me anything...");
        } else if (feature === "genimg") {
            setInputPlaceholder("Describe the image you want to generate...");
        } else {
            setInputPlaceholder("Ask something...");
        }
    }, [feature]);

    // NEW: Adjust the height of the input field
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.height = 'auto'; // Reset height
            const scrollHeight = inputRef.current.scrollHeight;

            // Set maximum height to introduce scrolling.
            const maxHeight = 200;  // Adjust this value.

            if (scrollHeight > maxHeight) {
                setInputHeight(`${maxHeight}px`); // Fixed height with scroll.
                setIsScrolling(true); // Turn scrolling on.
            } else {
                setInputHeight(`${scrollHeight}px`); // Expand to content height.
                setIsScrolling(false); // Keep scrolling off.
            }
        }
    }, [input]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!input.trim()) return;

        setStartRes(true);
        setPrevFeature(feature);
        setPrevInput(input);
        prevUser.prompt = input;
        setInput("");

        setLoading(true)
        try {
            if (feature === "genimg") {
                await handleGenerateImg();
            } else if (feature === "upload") {
                // Handle uploaded image processing
                if (user.data) {
                    const result = await generateResponse(input, feature);
                    setShowResult(result);
                }
            } else {
                // Regular chat
                const result = await generateResponse(input, feature);
                setShowResult(result);
            }

            setInput("");
            setHasSubmitted(true);
        } catch (error) {
            console.error("Error:", error);
            setShowResult("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleFeatureSelect = (selectedFeature) => {
        setFeature(selectedFeature);
        setPopUp(false);

        if (selectedFeature === "upload") {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const maxSizeInBytes = 5 * 1024 * 1024; // 5MB limit
        if (file.size > maxSizeInBytes) {
            alert('File size exceeds the limit of 5MB.');
            return;
        }

        if (!file.type.match('image.*') && file.type !== 'application/pdf') {
            alert('Please select an image file (JPEG, PNG, etc.) or a PDF file.');
            return;
        }

        const reader = new FileReader();

        reader.onload = async (event) => {
            const base64 = event.target.result.split(",")[1];
            user.data = base64;
            user.mime_type = file.type;

            if (file.type.match('image.*')) {
                user.imgUrl = `data:${user.mime_type};base64,${user.data}`;
            } else {
                user.imgUrl = null; // No image URL for PDFs
            }

            setStartRes(true);
            prevUser.data = user.data;
            prevUser.mime_type = user.mime_type;
            prevUser.imgUrl = user.imgUrl;
            prevUser.prompt = input || "Uploaded file";
            setPrevInput(input || "Uploaded file");
            setHasSubmitted(true);

            if (input) {
                setLoading(true);
                try {
                    const result = await generateResponse(input, "upload");
                    setShowResult(result);
                } catch (error) {
                    setShowResult("Failed to process file: " + error);
                } finally {
                    setLoading(false);
                }
            }
        };

        if (file.type.match('image.*') || file.type === 'application/pdf') {
            reader.readAsDataURL(file);
        }
    };

    const togglePopUp = (e) => {
        e.preventDefault();
        setPopUp(!popUp);
    };

    const renderAddIcon = () => {
        if (startRes) {
            return <FaPlus className="feature-icon" />;
        }

        switch (feature) {
            case "genimg":
                return <RiImageAiLine className="feature-icon" id="genImg" />;
            case "upload":
                return <BiSolidImageAdd className="feature-icon" id="uploadImg" />;
            default:
                return <FaPlus className="feature-icon" />;
        }
    };

    return (
        <div className='home'>
            <nav>
                <div className="logo">
                    <RiSailboatLine className="logo-icon" />
                    <span>BoatSkizze</span>
                </div>
            </nav>

            <input
                type="file"
                accept="image/*, application/pdf"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

            {startRes ? (
                <div className="chat-container">
                    <Chat />
                </div>
            ) : (
                <div className="hero">
                    <span id='tag'>What can I help with?</span>
                    <div className='cate'>
                        <div className="upImg" onClick={() => handleFeatureSelect("upload")}>
                            <BiSolidImageAdd />
                            <span>Upload Image/PDF</span>
                        </div>
                        <div className="genImg" onClick={() => handleFeatureSelect("genimg")}>
                            <RiImageAiLine />
                            <span>Generate Image</span>
                        </div>
                        <div className="chat" onClick={() => handleFeatureSelect("chat")}>
                            <BsChatRight />
                            <span>Let's Chat</span>
                        </div>
                    </div>
                </div>
            )}

            <div className={`input-container ${startRes && hasSubmitted ? 'bottom-position' : 'center-position'}`}>
                <form className='input-box' onSubmit={handleSubmit}>
                    <div
                        id='add'
                        className={popUp ? 'active' : ''}
                        onClick={togglePopUp}
                    >
                        {user.imgUrl ? (
                            <img src={user.imgUrl} alt="preview" id='im' />
                        ) : user.mime_type === 'application/pdf' ? (
                            <span role="img" aria-label="pdf-icon">📄</span>
                        ) : (
                            renderAddIcon()
                        )}
                    </div>
                    {popUp && (
                        <div className="pop-up">
                            <div className="select-up" onClick={() => handleFeatureSelect("upload")}>
                                <BiSolidImageAdd />
                                <span>Upload Image/PDF</span>
                            </div>
                            <div className="select-gen" onClick={() => handleFeatureSelect("genimg")}>
                                <RiImageAiLine />
                                <span>Generate Image</span>
                            </div>
                        </div>
                    )}
                    <textarea // Changed to textarea
                        ref={inputRef} // Assign the ref.
                        type="text"
                        placeholder={inputPlaceholder}
                        onChange={(e) => setInput(e.target.value)}
                        value={input}
                        style={{
                            height: inputHeight,
                            overflowY: isScrolling ? 'auto' : 'hidden',  // Add scrollbar when needed.
                            resize: 'none', // Disable manual resizing
                            lineHeight: '1.4' // Add Line Height for better view
                        }}
                    />
                    {input && (
                        <button id='submit' type="submit">
                            <FaArrowUpLong />
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
};

export default Home;