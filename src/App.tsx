
import { ChangeEvent, DragEvent, ReactNode, useEffect, useRef, useState } from 'react'
import { ApiError, PredictionResponse, predictLeaf } from './services/api'

type Route = '/' | '/detect' | '/guide' | '/how-it-works' | '/about' | '/results'
type Language = 'en' | 'bn'
type Theme = 'light' | 'dark'
type T = (text: string) => string
type IconName = 'arrow' | 'brain' | 'camera' | 'check' | 'chevron' | 'clock' | 'close' | 'globe' | 'image' | 'layers' | 'leaf' | 'menu' | 'moon' | 'shield' | 'spark' | 'sun' | 'upload'

const routes = new Set<Route>(['/', '/detect', '/guide', '/how-it-works', '/about', '/results'])

const bn: Record<string, string> = {
  Home: 'হোম', 'AI Detection': 'এআই শনাক্তকরণ', 'Disease Guide': 'রোগ নির্দেশিকা', 'How It Works': 'যেভাবে কাজ করে', About: 'প্রকল্প পরিচিতি',
  'Analyze a Leaf': 'একটি পাতা বিশ্লেষণ করুন', 'Toggle navigation': 'নেভিগেশন খুলুন বা বন্ধ করুন', 'Main navigation': 'প্রধান নেভিগেশন', 'Mobile navigation': 'মোবাইল নেভিগেশন',
  'Switch to Bangla': 'বাংলা ভাষা নির্বাচন করুন', 'Switch to English': 'ইংরেজি ভাষা নির্বাচন করুন', 'Switch to dark mode': 'ডার্ক মোড চালু করুন', 'Switch to light mode': 'লাইট মোড চালু করুন',
  'Research-powered agricultural intelligence': 'গবেষণাভিত্তিক কৃষি বুদ্ধিমত্তা', 'Smart Moringa Leaf': 'স্মার্ট সজিনা পাতার', 'Disease Detection': 'রোগ শনাক্তকরণ', 'with AI': 'এআই-এর মাধ্যমে',
  'Upload a Moringa leaf image and let a Hybrid CNN-Transformer model classify its condition—with transparent, explainable insights.': 'সজিনা পাতার একটি ছবি আপলোড করুন। হাইব্রিড CNN-Transformer মডেলটি স্বচ্ছ ও ব্যাখ্যাযোগ্য তথ্যসহ পাতার অবস্থা শ্রেণিবদ্ধ করবে।',
  'Explore Disease Guide': 'রোগ নির্দেশিকা দেখুন', '3 leaf classes': 'পাতার ৩টি শ্রেণি', 'Explainable AI': 'ব্যাখ্যাযোগ্য এআই', 'Privacy-conscious': 'গোপনীয়তা সচেতন',
  'Fresh Moringa leaves held in a sunlit garden': 'রোদেলা বাগানে সতেজ সজিনা পাতা', 'AI-assisted analysis': 'এআই-সহায়ক বিশ্লেষণ', 'Hybrid architecture': 'হাইব্রিড আর্কিটেকচার', 'Explainable results': 'ব্যাখ্যাযোগ্য ফলাফল',
  'Built for clarity': 'সহজে বোঝার জন্য নির্মিত', 'Intelligence you can understand': 'যে বুদ্ধিমত্তা আপনি বুঝতে পারবেন', 'Advanced deep learning, thoughtfully presented to support Moringa leaf assessment and research.': 'সজিনা পাতা মূল্যায়ন ও গবেষণায় সহায়তার জন্য উন্নত ডিপ লার্নিংকে সহজ ও সুপরিকল্পিতভাবে উপস্থাপন করা হয়েছে।',
  'AI-powered detection': 'এআই-চালিত শনাক্তকরণ', 'A Hybrid CNN-Transformer architecture designed to classify Moringa leaf images across three defined classes.': 'সজিনা পাতার ছবিকে নির্ধারিত তিনটি শ্রেণিতে ভাগ করার জন্য তৈরি হাইব্রিড CNN-Transformer আর্কিটেকচার।',
  'Streamlined analysis': 'সুবিন্যস্ত বিশ্লেষণ', 'A simple image-to-insight workflow designed to deliver model output clearly when the analysis service is connected.': 'বিশ্লেষণ সেবা সংযুক্ত হলে মডেলের ফলাফল স্পষ্টভাবে দেখানোর জন্য সহজ ছবি-থেকে-তথ্য কর্মপ্রবাহ।',
  'Explainable predictions': 'ব্যাখ্যাযোগ্য পূর্বাভাস', 'Go beyond a label with Grad-CAM visualizations supplied by the model backend.': 'মডেল ব্যাকএন্ড থেকে পাওয়া Grad-CAM ভিজ্যুয়ালাইজেশনের মাধ্যমে শুধু লেবেলের চেয়েও বেশি জানুন।', 'Learn more': 'আরও জানুন',
  'AI detection': 'এআই শনাক্তকরণ', 'Analyze a Moringa leaf': 'একটি সজিনা পাতা বিশ্লেষণ করুন', 'Upload one clear leaf image. Your configured model service will process it and return its analysis—no predictions are generated in the browser.': 'একটি পরিষ্কার পাতার ছবি আপলোড করুন। আপনার কনফিগার করা মডেল সেবা ছবিটি প্রক্রিয়া করে বিশ্লেষণ পাঠাবে—ব্রাউজারে কোনো পূর্বাভাস তৈরি হয় না।',
  'Step 1 of 1': 'ধাপ ১-এর ১', 'Upload leaf image': 'পাতার ছবি আপলোড করুন', 'Secure upload': 'নিরাপদ আপলোড', 'Drop your leaf image here': 'পাতার ছবিটি এখানে ছেড়ে দিন', 'or click to browse from your device': 'অথবা ডিভাইস থেকে বেছে নিতে ক্লিক করুন', 'JPG, JPEG or PNG · Maximum 10 MB': 'JPG, JPEG বা PNG · সর্বোচ্চ ১০ MB',
  'Selected Moringa leaf preview': 'নির্বাচিত সজিনা পাতার প্রিভিউ', 'Remove selected image': 'নির্বাচিত ছবি সরান', 'Ready to analyze': 'বিশ্লেষণের জন্য প্রস্তুত', 'Analyzing leaf…': 'পাতা বিশ্লেষণ করা হচ্ছে…', 'Analyze Leaf': 'পাতা বিশ্লেষণ করুন', 'Images are sent only to the API endpoint you configure.': 'ছবি শুধু আপনার কনফিগার করা API এন্ডপয়েন্টেই পাঠানো হয়।',
  'For the best analysis': 'সেরা বিশ্লেষণের জন্য', 'Capture a clear leaf photo': 'পাতার পরিষ্কার ছবি তুলুন', 'Use natural light': 'প্রাকৃতিক আলো ব্যবহার করুন', 'Avoid harsh shadows and glare.': 'তীব্র ছায়া ও আলোর ঝলক এড়িয়ে চলুন।', 'Keep the leaf in focus': 'পাতা ফোকাসে রাখুন', 'Make sure its edges and surface are visible.': 'পাতার কিনারা ও উপরিভাগ স্পষ্ট রাখুন।', 'Use a simple background': 'সাধারণ ব্যাকগ্রাউন্ড ব্যবহার করুন', 'Reduce clutter around the leaf.': 'পাতার চারপাশে অপ্রয়োজনীয় বস্তু রাখবেন না।',
  'This research tool supports model-assisted classification. Its output is not a guarantee or professional diagnosis.': 'এই গবেষণা টুলটি মডেল-সহায়ক শ্রেণিবিন্যাসে সহায়তা করে। এর ফলাফল নিশ্চয়তা বা পেশাদার রোগনির্ণয় নয়।',
  'Please choose a JPG, JPEG, or PNG image.': 'অনুগ্রহ করে JPG, JPEG বা PNG ছবি বেছে নিন।', 'This image is over 10 MB. Please choose a smaller file.': 'ছবিটি ১০ MB-এর বেশি। অনুগ্রহ করে ছোট ছবি বেছে নিন।', 'Choose a Moringa leaf image before starting the analysis.': 'বিশ্লেষণ শুরুর আগে সজিনা পাতার একটি ছবি বেছে নিন।', 'Analysis could not be completed. Please try again.': 'বিশ্লেষণ সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।',
  'The prediction service is not configured yet. Add VITE_API_BASE_URL to connect the FastAPI backend.': 'পূর্বাভাস সেবা এখনো কনফিগার করা হয়নি। FastAPI ব্যাকএন্ড সংযুক্ত করতে VITE_API_BASE_URL যোগ করুন।', 'The prediction service could not be reached. Check the API connection and try again.': 'পূর্বাভাস সেবার সঙ্গে যোগাযোগ করা যায়নি। API সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।', 'The prediction service returned an error. Please try again.': 'পূর্বাভাস সেবা একটি ত্রুটি পাঠিয়েছে। আবার চেষ্টা করুন।',
  'No analysis result yet': 'এখনো কোনো বিশ্লেষণ ফলাফল নেই', 'Results appear here only after a successful response from your configured prediction API.': 'আপনার কনফিগার করা পূর্বাভাস API থেকে সফল উত্তর পাওয়ার পরই এখানে ফলাফল দেখা যাবে।', 'Upload a leaf': 'একটি পাতা আপলোড করুন',
  'Analysis complete': 'বিশ্লেষণ সম্পন্ন', 'Leaf analysis result': 'পাতা বিশ্লেষণের ফলাফল', 'Review the model output and available visual explanations below.': 'নিচে মডেলের ফলাফল ও পাওয়া ভিজ্যুয়াল ব্যাখ্যাগুলো দেখুন।', 'Analyze another image': 'আরেকটি ছবি বিশ্লেষণ করুন', 'Predicted class': 'পূর্বাভাসকৃত শ্রেণি', 'Model confidence': 'মডেলের আস্থার মাত্রা', 'Model confidence reflects the model’s output, not a guarantee of correctness or a professional diagnosis.': 'মডেলের আস্থার মাত্রা শুধু মডেলের ফলাফল নির্দেশ করে; এটি সঠিকতার নিশ্চয়তা বা পেশাদার রোগনির্ণয় নয়।', 'Class probabilities': 'শ্রেণিভিত্তিক সম্ভাবনা', 'Original image': 'মূল ছবি', 'Uploaded Moringa leaf': 'আপলোড করা সজিনা পাতা',
  'See what informed the model': 'মডেলের সিদ্ধান্তের ভিত্তি দেখুন', 'These visualizations are displayed exactly as returned by the connected model API.': 'সংযুক্ত মডেল API যেভাবে পাঠায়, ভিজ্যুয়ালাইজেশনগুলো ঠিক সেভাবেই দেখানো হয়।', 'Grad-CAM heatmap': 'Grad-CAM হিটম্যাপ', 'Grad-CAM overlay': 'Grad-CAM ওভারলে', 'Not provided by API': 'API থেকে পাওয়া যায়নি',
  'Bacterial Spot Leaf': 'Bacterial Spot Leaf (ব্যাকটেরিয়াল স্পট পাতা)', 'Healthy Leaf': 'Healthy Leaf (সুস্থ পাতা)', 'Yellow Leaf': 'Yellow Leaf (হলুদ পাতা)',
  'Disease guide': 'রোগ নির্দেশিকা', 'Understand the three model classes': 'মডেলের তিনটি শ্রেণি বুঝুন', 'A concise guide to the labels used in this research project. It is not a treatment or diagnostic guide.': 'এই গবেষণা প্রকল্পে ব্যবহৃত লেবেলগুলোর সংক্ষিপ্ত পরিচিতি। এটি চিকিৎসা বা রোগনির্ণয় নির্দেশিকা নয়।',
  'A model classification category for leaves identified within the bacterial spot class in this research dataset.': 'এই গবেষণা ডেটাসেটে ব্যাকটেরিয়াল স্পট শ্রেণি হিসেবে চিহ্নিত পাতার মডেল শ্রেণিবিন্যাস।', 'A classification category representing leaves labeled as healthy in the research dataset.': 'গবেষণা ডেটাসেটে সুস্থ হিসেবে লেবেল করা পাতার শ্রেণিবিন্যাস।', 'A classification category for leaves identified within the yellow leaf class in this research dataset.': 'এই গবেষণা ডেটাসেটে হলুদ পাতার শ্রেণি হিসেবে চিহ্নিত পাতার মডেল শ্রেণিবিন্যাস।', 'Reference class': 'রেফারেন্স শ্রেণি', 'Model class': 'মডেল শ্রেণি', 'Analyze a leaf': 'একটি পাতা বিশ্লেষণ করুন',
  'Moringa foliage representing Bacterial Spot Leaf': 'ব্যাকটেরিয়াল স্পট শ্রেণির সজিনা পাতা', 'Moringa foliage representing Healthy Leaf': 'সুস্থ শ্রেণির সজিনা পাতা', 'Moringa foliage representing Yellow Leaf': 'হলুদ শ্রেণির সজিনা পাতা',
  'How it works': 'যেভাবে কাজ করে', 'From leaf image to explainable insight': 'পাতার ছবি থেকে ব্যাখ্যাযোগ্য তথ্য', 'A transparent five-stage workflow designed for a clear and responsible research experience.': 'স্পষ্ট ও দায়িত্বশীল গবেষণার জন্য স্বচ্ছ পাঁচ ধাপের কর্মপ্রবাহ।',
  'Image upload': 'ছবি আপলোড', 'A user selects a clear Moringa leaf image.': 'ব্যবহারকারী সজিনা পাতার একটি পরিষ্কার ছবি নির্বাচন করেন।', Preprocessing: 'প্রি-প্রসেসিং', 'The backend prepares the image for model input.': 'ব্যাকএন্ড ছবিটিকে মডেলের ইনপুটের জন্য প্রস্তুত করে।', 'Hybrid model': 'হাইব্রিড মডেল', 'CNN and Transformer features inform classification.': 'CNN ও Transformer ফিচার শ্রেণিবিন্যাসে সহায়তা করে।', Prediction: 'পূর্বাভাস', 'The model returns a class and confidence scores.': 'মডেল একটি শ্রেণি ও আস্থার স্কোর পাঠায়।', 'Visual methods help interpret model attention.': 'Grad-CAM ভিজ্যুয়ালাইজেশন মডেলের মনোযোগ বুঝতে সহায়তা করে।',
  'Model architecture': 'মডেল আর্কিটেকচার', 'Why combine CNNs and Transformers?': 'CNN ও Transformer কেন একসঙ্গে?', 'The research architecture combines convolutional feature extraction with Transformer-based representation learning. Explainability techniques are incorporated to help researchers inspect the visual evidence associated with model output.': 'গবেষণা আর্কিটেকচারটি কনভল্যুশনাল ফিচার এক্সট্রাকশনের সঙ্গে Transformer-ভিত্তিক রিপ্রেজেন্টেশন লার্নিং যুক্ত করে। মডেলের ফলাফলের সঙ্গে সম্পর্কিত ভিজ্যুয়াল প্রমাণ পর্যালোচনায় Grad-CAM যোগ করা হয়েছে।', 'Try the workflow': 'কর্মপ্রবাহটি ব্যবহার করুন', 'Local visual features': 'স্থানীয় ভিজ্যুয়াল ফিচার', 'Feature relationships': 'ফিচারের পারস্পরিক সম্পর্ক', Output: 'ফলাফল', '3 model classes': 'মডেলের ৩টি শ্রেণি',
  'About the project': 'প্রকল্প পরিচিতি', 'Research at the intersection of agriculture and responsible AI': 'কৃষি ও দায়িত্বশীল এআই-এর সমন্বয়ে গবেষণা', 'MoringaCare AI is an undergraduate research project exploring automated Moringa leaf classification using field-collected images, a Hybrid CNN-Transformer architecture, and Explainable AI.': 'MoringaCare AI একটি স্নাতক পর্যায়ের গবেষণা প্রকল্প। মাঠ থেকে সংগৃহীত ছবি, হাইব্রিড CNN-Transformer আর্কিটেকচার ও ব্যাখ্যাযোগ্য এআই ব্যবহার করে স্বয়ংক্রিয় সজিনা পাতা শ্রেণিবিন্যাস এখানে অনুসন্ধান করা হচ্ছে।',
  'Moringa specimen in a field setting': 'মাঠের পরিবেশে সজিনা পাতার নমুনা', 'Field-collected dataset': 'মাঠ থেকে সংগৃহীত ডেটাসেট', 'The project is grounded in Moringa leaf images collected in field conditions for academic research.': 'একাডেমিক গবেষণার জন্য মাঠের পরিবেশে সংগৃহীত সজিনা পাতার ছবির ওপর প্রকল্পটি ভিত্তি করে তৈরি।', 'The model design combines CNN and Transformer approaches for image classification research.': 'ছবি শ্রেণিবিন্যাস গবেষণার জন্য মডেলটি CNN ও Transformer পদ্ধতি একত্রিত করে।', 'Grad-CAM is used to make model behavior more transparent and inspectable.': 'মডেলের আচরণ আরও স্বচ্ছ ও পর্যালোচনাযোগ্য করতে Grad-CAM ব্যবহার করা হয়।',
  'Responsible use': 'দায়িত্বশীল ব্যবহার', 'Built as a research support tool': 'গবেষণা সহায়ক টুল হিসেবে নির্মিত', 'MoringaCare AI is an academic project, not a substitute for laboratory analysis or professional agricultural advice. Predictions should be interpreted carefully and validated through appropriate expert methods.': 'MoringaCare AI একটি একাডেমিক প্রকল্প; এটি পরীক্ষাগার বিশ্লেষণ বা পেশাদার কৃষি পরামর্শের বিকল্প নয়। পূর্বাভাস সতর্কতার সঙ্গে ব্যাখ্যা করতে হবে এবং উপযুক্ত বিশেষজ্ঞ পদ্ধতিতে যাচাই করতে হবে।',
  'Ready to explore?': 'অনুসন্ধানের জন্য প্রস্তুত?', 'Turn a leaf image into research insight': 'পাতার ছবিকে গবেষণার তথ্যে রূপ দিন', 'Upload a clear Moringa leaf image to your configured model service.': 'আপনার কনফিগার করা মডেল সেবায় সজিনা পাতার একটি পরিষ্কার ছবি আপলোড করুন।', 'Start an analysis': 'বিশ্লেষণ শুরু করুন',
  'Explainable AI for Moringa leaf classification research.': 'সজিনা পাতা শ্রেণিবিন্যাস গবেষণার জন্য ব্যাখ্যাযোগ্য এআই।', Explore: 'অনুসন্ধান', Project: 'প্রকল্প', 'Undergraduate research project.': 'স্নাতক গবেষণা প্রকল্প।', 'Model output is not a professional diagnosis.': 'মডেলের ফলাফল পেশাদার রোগনির্ণয় নয়।',
}

function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    brain: <><path d="M9.5 4.5A3 3 0 0 0 4 6.2a3 3 0 0 0 .6 5.8A3 3 0 0 0 9.5 15" /><path d="M14.5 4.5A3 3 0 0 1 20 6.2a3 3 0 0 1-.6 5.8 3 3 0 0 1-4.9 3" /><path d="M9.5 4.5v15M14.5 4.5v15M9.5 12H7m10 0h-2.5" /><path d="M9.5 19.5a3 3 0 0 1-4.8-2.4A3 3 0 0 1 4.6 12m9.9 7.5a3 3 0 0 0 4.8-2.4 3 3 0 0 0 .1-5.1" /></>,
    camera: <><path d="M14.5 5 13 3H7L5.5 5H3v15h18V5z" /><circle cx="12" cy="12.5" r="4" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m4 17 5-5 4 4 2-2 5 4" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    leaf: <><path d="M20 4C10 4 5 9 5 15c0 3 2 5 5 5 6 0 10-7 10-16Z" /><path d="M4 21c3-6 7-9 12-12" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    moon: <path d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z" />,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6z" /><path d="m8 12 2.5 2.5L16 9" /></>,
    spark: <><path d="m12 3 1.2 4.2L17 9l-3.8 1.8L12 15l-1.2-4.2L7 9l3.8-1.8z" /><path d="m5 14 .7 2.3L8 17l-2.3.7L5 20l-.7-2.3L2 17l2.3-.7z" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l-1.42-1.42m11.3-11.3-1.42-1.42" /></>,
    upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5" /><path d="M4 15v5h16v-5" /></>,
  }
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

const Button = ({ children, variant = 'primary', onClick, disabled }: { children: ReactNode; variant?: 'primary' | 'secondary' | 'light'; onClick?: () => void; disabled?: boolean }) => <button type="button" onClick={onClick} disabled={disabled} className={`btn btn-${variant}`}>{children}</button>
const SectionIntro = ({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) => <div className="section-intro"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{body}</p></div>

function Header({ route, navigate, language, setLanguage, theme, toggleTheme, t }: { route: Route; navigate: (r: Route) => void; language: Language; setLanguage: (l: Language) => void; theme: Theme; toggleTheme: () => void; t: T }) {
  const [open, setOpen] = useState(false)
  const links: [string, Route][] = [['Home', '/'], ['AI Detection', '/detect'], ['Disease Guide', '/guide'], ['How It Works', '/how-it-works'], ['About', '/about']]
  const go = (path: Route) => { navigate(path); setOpen(false) }
  const controls = <div className="nav-controls"><button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')} aria-label={t(language === 'en' ? 'Switch to Bangla' : 'Switch to English')}><Icon name="globe" size={17} /><span className={language === 'en' ? 'selected' : ''}>EN</span><i></i><span className={language === 'bn' ? 'selected' : ''}>বাংলা</span></button><button className="theme-toggle" onClick={toggleTheme} aria-label={t(theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode')}><Icon name={theme === 'light' ? 'moon' : 'sun'} size={19} /></button></div>
  return <header className="site-header"><div className="nav-wrap"><button className="brand" onClick={() => go('/')} aria-label="MoringaCare AI"><span className="brand-mark"><Icon name="leaf" size={22} /></span><span>MoringaCare <b>AI</b></span></button><nav className="desktop-nav" aria-label={t('Main navigation')}>{links.map(([label, path]) => <button key={path} className={route === path ? 'active' : ''} onClick={() => go(path)}>{t(label)}</button>)}</nav><div className="desktop-controls">{controls}</div><Button onClick={() => go('/detect')}><Icon name="camera" size={18} />{t('Analyze a Leaf')}</Button><button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t('Toggle navigation')}><Icon name={open ? 'close' : 'menu'} /></button></div>{open && <nav className="mobile-nav" aria-label={t('Mobile navigation')}>{links.map(([label, path]) => <button key={path} className={route === path ? 'active' : ''} onClick={() => go(path)}>{t(label)}<Icon name="chevron" size={18} /></button>)}{controls}<Button onClick={() => go('/detect')}><Icon name="camera" size={18} />{t('Analyze a Leaf')}</Button></nav>}</header>
}

function Hero({ navigate, t }: { navigate: (r: Route) => void; t: T }) {
  const features: [IconName, string, string][] = [['brain', 'AI-powered detection', 'A Hybrid CNN-Transformer architecture designed to classify Moringa leaf images across three defined classes.'], ['clock', 'Streamlined analysis', 'A simple image-to-insight workflow designed to deliver model output clearly when the analysis service is connected.'], ['layers', 'Explainable predictions', 'Go beyond a label with Grad-CAM visualizations supplied by the model backend.']]
  return <main><section className="hero"><div className="hero-copy"><div className="status-pill"><span></span>{t('Research-powered agricultural intelligence')}</div><h1>{t('Smart Moringa Leaf')} <em>{t('Disease Detection')}</em> {t('with AI')}</h1><p>{t('Upload a Moringa leaf image and let a Hybrid CNN-Transformer model classify its condition—with transparent, explainable insights.')}</p><div className="hero-actions"><Button onClick={() => navigate('/detect')}>{t('Analyze a Leaf')}<Icon name="arrow" /></Button><Button variant="secondary" onClick={() => navigate('/guide')}>{t('Explore Disease Guide')}</Button></div><div className="trust-row"><span><Icon name="check" size={17} />{t('3 leaf classes')}</span><span><Icon name="check" size={17} />{t('Explainable AI')}</span><span><Icon name="check" size={17} />{t('Privacy-conscious')}</span></div></div><div className="hero-visual"><div className="photo-frame"><img src="/images/moringa-hero.png" alt={t('Fresh Moringa leaves held in a sunlit garden')} /></div><div className="floating-card float-top"><span className="icon-box"><Icon name="spark" /></span><div><b>{t('AI-assisted analysis')}</b><small>{t('Hybrid architecture')}</small></div></div><div className="floating-card float-bottom"><span className="pulse-dot"></span><div><b>{t('Explainable results')}</b><small>Grad-CAM</small></div></div></div></section><section className="feature-section"><SectionIntro eyebrow={t('Built for clarity')} title={t('Intelligence you can understand')} body={t('Advanced deep learning, thoughtfully presented to support Moringa leaf assessment and research.')} /><div className="feature-grid">{features.map(([icon, title, body], i) => <article className="feature-card" key={title}><div className="feature-number">0{i + 1}</div><span className="feature-icon"><Icon name={icon} size={25} /></span><h3>{t(title)}</h3><p>{t(body)}</p><span className="learn-link">{t('Learn more')}<Icon name="arrow" size={16} /></span></article>)}</div></section><CtaBand navigate={navigate} t={t} /></main>
}

function UploadPage({ onResult, t }: { onResult: (r: PredictionResponse, p: string) => void; t: T }) {
  const [file, setFile] = useState<File | null>(null), [preview, setPreview] = useState(''), [dragging, setDragging] = useState(false), [error, setError] = useState(''), [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  const choose = (candidate?: File) => { setError(''); if (!candidate) return; if (!['image/jpeg', 'image/png'].includes(candidate.type)) return setError(t('Please choose a JPG, JPEG, or PNG image.')); if (candidate.size > 10 * 1024 * 1024) return setError(t('This image is over 10 MB. Please choose a smaller file.')); if (preview) URL.revokeObjectURL(preview); setFile(candidate); setPreview(URL.createObjectURL(candidate)) }
  const drop = (e: DragEvent) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files[0]) }
  const analyze = async () => { if (!file) return setError(t('Choose a Moringa leaf image before starting the analysis.')); setLoading(true); setError(''); try { onResult(await predictLeaf(file), preview) } catch (err) { const key = err instanceof ApiError ? ({ config: 'The prediction service is not configured yet. Add VITE_API_BASE_URL to connect the FastAPI backend.', network: 'The prediction service could not be reached. Check the API connection and try again.', response: 'The prediction service returned an error. Please try again.' }[err.code]) : 'Analysis could not be completed. Please try again.'; setError(t(key)) } finally { setLoading(false) } }
  const clear = () => { setFile(null); setPreview(''); setError(''); if (inputRef.current) inputRef.current.value = '' }
  return <main className="page-shell"><SectionIntro eyebrow={t('AI detection')} title={t('Analyze a Moringa leaf')} body={t('Upload one clear leaf image. Your configured model service will process it and return its analysis—no predictions are generated in the browser.')} /><div className="detection-layout"><section className="upload-card"><div className="card-heading"><div><span>{t('Step 1 of 1')}</span><h3>{t('Upload leaf image')}</h3></div><span className="secure-label"><Icon name="shield" size={17} />{t('Secure upload')}</span></div>{!preview ? <div className={`dropzone ${dragging ? 'dragging' : ''}`} onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={drop} onClick={() => inputRef.current?.click()}><span className="upload-icon"><Icon name="upload" size={28} /></span><h3>{t('Drop your leaf image here')}</h3><p>{t('or click to browse from your device')}</p><span className="file-hint">{t('JPG, JPEG or PNG · Maximum 10 MB')}</span><input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={(e: ChangeEvent<HTMLInputElement>) => choose(e.target.files?.[0])} hidden /></div> : <div className="preview-box"><img src={preview} alt={t('Selected Moringa leaf preview')} /><button onClick={clear} aria-label={t('Remove selected image')}><Icon name="close" size={18} /></button><div className="preview-meta"><span className="icon-box"><Icon name="image" /></span><div><b>{file?.name}</b><small>{file ? (file.size / 1048576).toFixed(2) : 0} MB · {t('Ready to analyze')}</small></div></div></div>}{error && <div className="error-message" role="alert"><span>!</span>{error}</div>}<Button onClick={analyze} disabled={!file || loading}>{loading ? <><span className="spinner"></span>{t('Analyzing leaf…')}</> : <><Icon name="spark" size={18} />{t('Analyze Leaf')}</>}</Button><p className="privacy-note"><Icon name="shield" size={15} />{t('Images are sent only to the API endpoint you configure.')}</p></section><aside className="tips-card"><span className="eyebrow">{t('For the best analysis')}</span><h3>{t('Capture a clear leaf photo')}</h3><div className="mini-photo"><img src="/images/moringa-hero.png" alt="" /></div><ul>{[['Use natural light', 'Avoid harsh shadows and glare.'], ['Keep the leaf in focus', 'Make sure its edges and surface are visible.'], ['Use a simple background', 'Reduce clutter around the leaf.']].map(([a,b]) => <li key={a}><span><Icon name="check" size={16} /></span><div><b>{t(a)}</b><p>{t(b)}</p></div></li>)}</ul><p className="research-note">{t('This research tool supports model-assisted classification. Its output is not a guarantee or professional diagnosis.')}</p></aside></div></main>
}

const classNameLabel = (name: string, t: T) => { const key = Object.keys(bn).find(k => ['Bacterial Spot Leaf', 'Healthy Leaf', 'Yellow Leaf'].includes(k) && name.toLowerCase().replace(/[_-]/g, ' ').includes(k.toLowerCase().replace(' leaf', ''))); return key ? t(key) : name }

function ResultsPage({ result, image, navigate, t }: { result: PredictionResponse | null; image: string; navigate: (r: Route) => void; t: T }) {
  if (!result) return <main className="page-shell empty-result"><span className="upload-icon"><Icon name="layers" size={28} /></span><h2>{t('No analysis result yet')}</h2><p>{t('Results appear here only after a successful response from your configured prediction API.')}</p><Button onClick={() => navigate('/detect')}>{t('Upload a leaf')}<Icon name="arrow" /></Button></main>

  const explanations = [
    ['Grad-CAM heatmap', result.explanations?.gradcam_heatmap],
    ['Grad-CAM overlay', result.explanations?.gradcam_overlay],
  ] as const

  const available = explanations.filter(([, source]) => source)

  return <main className="page-shell results-page"><div className="result-title"><div><span className="eyebrow">{t('Analysis complete')}</span><h2>{t('Leaf analysis result')}</h2><p>{t('Review the model output and available visual explanations below.')}</p></div><Button variant="secondary" onClick={() => navigate('/detect')}>{t('Analyze another image')}</Button></div><div className="result-grid"><section className="result-summary"><span className="result-label">{t('Predicted class')}</span><h3>{classNameLabel(result.predicted_class, t)}</h3><div className="confidence"><b>{Math.round(result.confidence * 100)}%</b><span>{t('Model confidence')}</span></div><p className="disclaimer">{t('Model confidence reflects the model’s output, not a guarantee of correctness or a professional diagnosis.')}</p><div className="probabilities"><h4>{t('Class probabilities')}</h4>{Object.entries(result.probabilities).map(([label, value]) => <div key={label} className="prob-row"><div><span>{classNameLabel(label, t)}</span><b>{Math.round(value * 100)}%</b></div><div className="bar"><span style={{ width: `${value * 100}%` }}></span></div></div>)}</div></section><section className="original-image"><span className="result-label">{t('Original image')}</span><img src={image} alt={t('Uploaded Moringa leaf')} /></section></div>{available.length > 0 && <section className="explain-section"><SectionIntro eyebrow={t('Explainable AI')} title={t('See what informed the model')} body={t('These visualizations are displayed exactly as returned by the connected model API.')} /><div className="explain-grid">{available.map(([label, source]) => <article key={label}><h3>{t(label)}</h3><img src={source} alt={t(label)} /></article>)}</div></section>}</main>
}

const guideItems = [['Bacterial Spot Leaf', 'A model classification category for leaves identified within the bacterial spot class in this research dataset.', '/images/bacterial-spot.png'], ['Healthy Leaf', 'A classification category representing leaves labeled as healthy in the research dataset.', '/images/healthy-leaf.png'], ['Yellow Leaf', 'A classification category for leaves identified within the yellow leaf class in this research dataset.', '/images/yellow-leaf.png']]

function GuidePage({ navigate, t }: { navigate: (r: Route) => void; t: T }) {
  return <main className="page-shell"><SectionIntro eyebrow={t('Disease guide')} title={t('Understand the three model classes')} body={t('A concise guide to the labels used in this research project. It is not a treatment or diagnostic guide.')} /><div className="guide-grid">{guideItems.map(([title, body, image]) => <article className="guide-card" key={title}><div className="guide-image"><img src={image} alt={t(`Moringa foliage representing ${title}`)} /><span>{t(title === 'Healthy Leaf' ? 'Reference class' : 'Model class')}</span></div><div><h3>{t(title)}</h3><p>{t(body)}</p><button onClick={() => navigate('/detect')}>{t('Analyze a leaf')}<Icon name="arrow" size={16} /></button></div></article>)}</div><CtaBand navigate={navigate} t={t} /></main>
}

const steps: [IconName, string, string][] = [
  ['upload', 'Image upload', 'A user selects a clear Moringa leaf image.'],
  ['image', 'Preprocessing', 'The backend prepares the image for model input.'],
  ['brain', 'Hybrid model', 'CNN and Transformer features inform classification.'],
  ['spark', 'Prediction', 'The model returns a class and confidence scores.'],
  ['layers', 'Explainable AI', 'Visual methods help interpret model attention.'],
]

function HowPage({ navigate, t }: { navigate: (r: Route) => void; t: T }) {
  return <main className="page-shell"><SectionIntro eyebrow={t('How it works')} title={t('From leaf image to explainable insight')} body={t('A transparent five-stage workflow designed for a clear and responsible research experience.')} /><div className="workflow">{steps.map(([icon,title,body],i) => <article key={title}><span className="step-num">{String(i+1).padStart(2,'0')}</span><span className="workflow-icon"><Icon name={icon} size={25} /></span><h3>{t(title)}</h3><p>{t(body)}</p>{i < steps.length-1 && <Icon name="chevron" className="step-arrow" />}</article>)}</div><section className="architecture"><div><span className="eyebrow">{t('Model architecture')}</span><h2>{t('Why combine CNNs and Transformers?')}</h2><p>{t('The research architecture combines convolutional feature extraction with Transformer-based representation learning. Explainability techniques are incorporated to help researchers inspect the visual evidence associated with model output.')}</p><Button onClick={() => navigate('/detect')}>{t('Try the workflow')}<Icon name="arrow" /></Button></div><div className="model-visual"><div><span>CNN</span><small>{t('Local visual features')}</small></div><Icon name="arrow" /><div><span>Transformer</span><small>{t('Feature relationships')}</small></div><Icon name="arrow" /><div><span>{t('Output')}</span><small>{t('3 model classes')}</small></div></div></section></main>
}

function AboutPage({ navigate, t }: { navigate: (r: Route) => void; t: T }) {
  const cards: [IconName,string,string][] = [
    ['leaf','Field-collected dataset','The project is grounded in Moringa leaf images collected in field conditions for academic research.'],
    ['brain','Hybrid architecture','The model design combines CNN and Transformer approaches for image classification research.'],
    ['layers','Explainable AI','Grad-CAM is used to make model behavior more transparent and inspectable.'],
  ]

  return <main className="page-shell about-page"><section className="about-hero"><div><span className="eyebrow">{t('About the project')}</span><h1>{t('Research at the intersection of agriculture and responsible AI')}</h1><p>{t('MoringaCare AI is an undergraduate research project exploring automated Moringa leaf classification using field-collected images, a Hybrid CNN-Transformer architecture, and Explainable AI.')}</p></div><div className="about-photo"><img src="/images/moringa-hero.png" alt={t('Moringa specimen in a field setting')} /></div></section><section className="research-grid">{cards.map(([icon,title,body]) => <article key={title}><span className="feature-icon"><Icon name={icon} /></span><h3>{t(title)}</h3><p>{t(body)}</p></article>)}</section><section className="ethics-card"><div><span className="eyebrow">{t('Responsible use')}</span><h2>{t('Built as a research support tool')}</h2></div><p>{t('MoringaCare AI is an academic project, not a substitute for laboratory analysis or professional agricultural advice. Predictions should be interpreted carefully and validated through appropriate expert methods.')}</p></section><CtaBand navigate={navigate} t={t} /></main>
}

function CtaBand({ navigate, t }: { navigate: (r: Route) => void; t: T }) {
  return <section className="cta-band"><span className="cta-leaf"><Icon name="leaf" size={42} /></span><div><span className="eyebrow">{t('Ready to explore?')}</span><h2>{t('Turn a leaf image into research insight')}</h2><p>{t('Upload a clear Moringa leaf image to your configured model service.')}</p></div><Button variant="light" onClick={() => navigate('/detect')}>{t('Start an analysis')}<Icon name="arrow" /></Button></section>
}

function Footer({ navigate, t }: { navigate: (r: Route) => void; t: T }) {
  return <footer><div className="footer-main"><div><button className="brand footer-brand" onClick={() => navigate('/')}><span className="brand-mark"><Icon name="leaf" size={22} /></span><span>MoringaCare <b>AI</b></span></button><p>{t('Explainable AI for Moringa leaf classification research.')}</p></div><div><b>{t('Explore')}</b><button onClick={() => navigate('/detect')}>{t('AI Detection')}</button><button onClick={() => navigate('/guide')}>{t('Disease Guide')}</button></div><div><b>{t('Project')}</b><button onClick={() => navigate('/how-it-works')}>{t('How It Works')}</button><button onClick={() => navigate('/about')}>{t('About')}</button></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MoringaCare AI. {t('Undergraduate research project.')}</span><span>{t('Model output is not a professional diagnosis.')}</span></div></footer>
}

export default function App() {
  const [route, setRoute] = useState<Route>(routes.has(window.location.pathname as Route) ? window.location.pathname as Route : '/')
  const [result, setResult] = useState<PredictionResponse | null>(null), [resultImage, setResultImage] = useState('')
  const [language, setLanguageState] = useState<Language>(() => localStorage.getItem('moringacare-language') === 'bn' ? 'bn' : 'en')
  const [theme, setTheme] = useState<Theme>(() => localStorage.getItem('moringacare-theme') === 'dark' ? 'dark' : 'light')
  const t: T = (text) => language === 'bn' ? bn[text] ?? text : text

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.lang = language === 'bn' ? 'bn' : 'en'
    localStorage.setItem('moringacare-theme', theme)
    localStorage.setItem('moringacare-language', language)
  }, [theme, language])

  useEffect(() => {
    const pop = () => setRoute(routes.has(window.location.pathname as Route) ? window.location.pathname as Route : '/')
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])

  const navigate = (next: Route) => {
    window.history.pushState({}, '', next)
    setRoute(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onResult = (data: PredictionResponse, image: string) => {
    setResult(data)
    setResultImage(image)
    navigate('/results')
  }

  const shared = { navigate, t }

  return <div className="app"><Header route={route} navigate={navigate} language={language} setLanguage={(l) => setLanguageState(l)} theme={theme} toggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')} t={t} />{route === '/' && <Hero {...shared} />}{route === '/detect' && <UploadPage onResult={onResult} t={t} />}{route === '/guide' && <GuidePage {...shared} />}{route === '/how-it-works' && <HowPage {...shared} />}{route === '/about' && <AboutPage {...shared} />}{route === '/results' && <ResultsPage result={result} image={resultImage} {...shared} />}<Footer {...shared} /></div>
}
