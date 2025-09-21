import React, { useContext } from 'react';
import { dataContext, prevUser } from '../context/UserContext';
import { RiImageAiLine, RiSailboatLine } from 'react-icons/ri';
import { FaRobot } from 'react-icons/fa';
import "../App.css";
import { ClipLoader } from "react-spinners";
import AiResponse from './AiResponse';

const Chat = () => {
    const {
        prevInput,
        showResult,
        feature,
        prevFeature,
        genImgUrl,
        loading
    } = useContext(dataContext);

    return (
        <div className="chat-container">
            {prevInput && (
                <div className="user-message-container">
                    <div className="user-message-bubble">
                        {prevUser.mime_type && prevUser.mime_type.match('image.*') ? (
                            <>
                                <img src={prevUser.imgUrl} alt="user uploaded" className='user-img' />
                                {prevUser.prompt && <p>{prevUser.prompt}</p>}
                            </>
                        ) : prevUser.mime_type === 'application/pdf' ? (
                            <>
                                <span role="img" aria-label="pdf-icon">📄</span>
                                {prevUser.prompt && <p>{prevUser.prompt}</p>}
                                <a
                                    href={`data:${prevUser.mime_type};base64,${prevUser.data}`}
                                    download="uploaded_document.pdf"
                                    className="download-btn"
                                >
                                    Download PDF
                                </a>
                            </>
                        ) : (
                            <span>{prevInput}</span>
                        )}
                    </div>
                </div>
            )}

            {(showResult || genImgUrl || loading) && (
                <div className="ai-response-container">
                    <div className="user-avatar">
                        <RiSailboatLine className="user-avatar-icon" />
                    </div>
                    <div className="ai-response-text">
                        {loading ? (
                            <span>
                                <ClipLoader color="#4a90e2" size={20} />
                                &nbsp; Processing...
                            </span>
                        ) : (
                            <>
                                {prevFeature === "genimg" ? (
                                    <>
                                        <p>Generated image for: "{prevInput}"</p>
                                        {genImgUrl && (
                                            <>
                                                <img src={genImgUrl} alt="generated" className='ai-img' />
                                                <a href={genImgUrl} download="BoatSkizze_image.png" className="download-btn">⬇️</a>
                                            </>
                                        )}
                                    </>
                                ) : (
                                  <div style={{ margin: "40px -30px" }}>
                                      <AiResponse />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
};

export default Chat;