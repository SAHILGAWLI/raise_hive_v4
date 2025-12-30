import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useStateContext } from "../context";
import { money } from "../assets";
import { CustomButton, FormField, Loader } from "../components";
import { Button } from "@nextui-org/react";

const CreateCampaign = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { createCampaign } = useStateContext();
  const [form, setForm] = useState({
    name: "",
    title: "",
    category: "Fundraiser",
    email: "",
    description: "",
    target: "",
    deadline: "",
    image: [],
    faqs: [],
    packages: [],
  });
  const [imageUrl, setImageUrl] = useState("");

  const handleFAQChange = (index, fieldName, value) => {
    const updatedFAQs = [...form.faqs];
    updatedFAQs[index][fieldName] = value;
    setForm({ ...form, faqs: updatedFAQs });
  };

  const addFAQ = () => {
    setForm({ ...form, faqs: [...form.faqs, { question: "", answer: "" }] });
  };

  const removeFAQ = (index) => {
    const updatedFAQs = [...form.faqs];
    updatedFAQs.splice(index, 1);
    setForm({ ...form, faqs: updatedFAQs });
  };
  const handleFormFieldChange = (fieldName, e) => {
    setForm({ ...form, [fieldName]: e.target.value });
  };

  const handlePackageChange = (index, fieldName, value) => {
    const updatedPackage = [...form.packages];
    updatedPackage[index][fieldName] = value;
    setForm({ ...form, packages: updatedPackage });
  };

  const addPackage = () => {
    setForm({
      ...form,
      packages: [...form.packages, { amount: "", discount: "" }],
    });
  };

  const removePackage = (index) => {
    const updatedPackage = [...form.packages];
    updatedPackage.splice(index, 1);
    setForm({ ...form, packages: updatedPackage });
  };

  const handleAddImage = () => {
    if (imageUrl.trim()) {
      setForm({ ...form, image: [...form.image, imageUrl.trim()] });
      setImageUrl("");
      toast.success("Image URL added!");
    }
  };

  const handleRemoveImage = (index) => {
    const updatedImages = [...form.image];
    updatedImages.splice(index, 1);
    setForm({ ...form, image: updatedImages });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!form.title || !form.description || !form.target || !form.deadline) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    if (form.image.length === 0) {
      toast.error("Please add at least one image URL.");
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await createCampaign({
        ...form,
        target: ethers.utils.parseUnits(form.target, 18),
      });
      
      if (result?.success) {
        setTimeout(() => navigate("/"), 1500);
      }
      // On failure, stay on page so user can retry
    } catch (error) {
      console.error("Error creating campaign:", error);
      toast.error("Error creating campaign. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const renderFAQs = () => {
    return form.faqs.map((faq, index) => (
      <div key={index} className="flex flex-wrap gap-[40px]">
        <FormField
          labelName={`FAQ ${index + 1} *`}
          placeholder="Question"
          inputType="text"
          value={faq.question}
          handleChange={(e) =>
            handleFAQChange(index, "question", e.target.value)
          }
        />
        <FormField
          labelName="Answer *"
          placeholder="Answer"
          inputType="text"
          value={faq.answer}
          handleChange={(e) => handleFAQChange(index, "answer", e.target.value)}
        />
        {form.faqs.length > 1 && (
          <Button   type="button" onClick={() => removeFAQ(index)}>
            Remove FAQ
          </Button>
        )}
      </div>
    ));
  };

  const renderPackages = () => {
    return form.packages.map((pack, index) => (
      <div key={index} className="flex flex-wrap gap-[40px]">
        <FormField
          labelName={`Package ${index + 1} *`}
          placeholder="ETH"
          inputType="text"
          value={pack.amount}
          handleChange={(e) =>
            handlePackageChange(index, "amount", e.target.value)
          }
        />
        <FormField
          labelName="Discount *"
          placeholder="%"
          inputType="text"
          value={pack.discount}
          handleChange={(e) =>
            handlePackageChange(index, "discount", e.target.value)
          }
        />
        {form.packages.length > 1 && (
          <Button type="button" onClick={() => removePackage(index)}>
            Remove package
          </Button>
        )}
      </div>
    ));
  };

  return (
    <div className=" flex justify-center items-center flex-col rounded-[10px] sm:p-10 mt-8 p-4 bg-white dark:bg-[#1c1c24]">
      <ToastContainer />
      {isLoading && <Loader />}
      <div className="flex justify-center items-center p-[16px] sm:min-w-[380px] bg-[#8c6dfd] rounded-[10px]">
        <h1 className="font-epilogue font-bold sm:text-[25px] text-[18px] leading-[38px] text-white">
          Start a Campaign
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full mt-[65px] flex flex-col gap-[30px]"
      >
        <div className="flex flex-wrap gap-[40px]">
          <FormField
            labelName="Your Name *"
            placeholder="John Doe"
            inputType="text"
            value={form.name}
            handleChange={(e) => handleFormFieldChange("name", e)}
          />
          <FormField
            labelName="Campaign Title *"
            placeholder="Write a title"
            inputType="text"
            value={form.title}
            handleChange={(e) => handleFormFieldChange("title", e)}
          />
          <FormField
            labelName="Select Category *"
            placeholder="Select..."
            isCategory
            value={form.category}
            handleChange={(e) => handleFormFieldChange("category", e)}
          />
          <FormField
            labelName="Enter Email"
            placeholder="example@example.com"
            value={form.email}
            handleChange={(e) => handleFormFieldChange("email", e)}
          />
        </div>
        <FormField
          labelName="Story * (Markdown supported)"
          placeholder="Write your story "
          isTextArea
          value={form.description}
          handleChange={(e) => handleFormFieldChange("description", e)}
        />

        <div className="w-full flex justify-center items-center p-4 bg-[#8c6dfd] h-[120px] rounded-[10px]">
          <img
            src={money}
            alt="money"
            className="w-[40px] h-[40px] object-contain"
          />
          <h4 className="font-epilogue font-bold text-[25px] text-white ml-[20px]">
            You will get 100% of the raised amount
          </h4>
        </div>
        <div className="flex flex-wrap gap-[40px]">
          {renderFAQs()} {/* Render FAQ input fields */}
          <Button
            // className="bg-[#8c6dfd] rounded-md p-2 "
            type="button"
            onClick={addFAQ}
          >
            Add FAQ
          </Button>
        </div>
        <div className="flex flex-wrap gap-[40px]">
          {renderPackages()} {/* Render FAQ input fields */}
          <Button
            // className="bg-[#8c6dfd] rounded-md p-2 "
            type="button"
            onClick={addPackage}
          >
            Add Package
          </Button>
        </div>
        <div className="flex flex-wrap gap-[40px]">
          <FormField
            labelName="Goal *"
            placeholder="ETH 0.50"
            inputType="number"
            value={form.target}
            handleChange={(e) => handleFormFieldChange("target", e)}
          />
          <FormField
            labelName="End Date *"
            placeholder="End Date"
            inputType="date"
            value={form.deadline}
            handleChange={(e) => handleFormFieldChange("deadline", e)}
          />
        </div>

        {/* Image URL Input Section */}
        <div className="flex flex-col gap-4">
          <label className="font-epilogue font-medium text-[14px] leading-[22px] text-gray-700 dark:text-gray-300">
            Campaign Images *
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="Paste image URL (e.g., https://example.com/image.jpg)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="flex-1 py-[15px] sm:px-[25px] px-[15px] outline-none border-[1px] border-gray-200 dark:border-[#3a3a43] bg-transparent font-epilogue text-[14px] placeholder:text-[#4b5264] rounded-[10px] dark:text-white"
            />
            <Button
              type="button"
              onClick={handleAddImage}
              className="bg-[#8c6dfd] text-white px-6 rounded-[10px]"
            >
              Add
            </Button>
          </div>
          {form.image.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {form.image.map((url, index) => (
                <div key={index} className="relative group">
                  <img
                    src={url}
                    alt={`Campaign ${index + 1}`}
                    className="w-24 h-24 object-cover rounded-lg border border-gray-200 dark:border-[#3a3a43]"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/96?text=Invalid";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="text-[12px] text-gray-500 dark:text-gray-400">
            Add image URLs from any hosting service (Imgur, Cloudinary, etc.)
          </p>
        </div>

        <div className="flex justify-center items-center mt-[40px]">
          <Button
            type={"submit"}
            fullWidth={true}
            className={
              "font-epilogue h-[50px] font-semibold text-[18px]  text-white px-4 rounded-[10px] bg-[#8c6dfd]"
            }
          >
            Submit new campaign
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateCampaign;
