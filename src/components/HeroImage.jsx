"use client";

import React from 'react';
import Image from 'next/image';

const HeroImage = () => {
  return (
    <div className='flex justify-center items-center'>
      <Image
        src='https://imagedelivery.net/LqiWLm-3MGbYHtFuUbcBtA/119580eb-abd9-4191-b93a-f01938786700/public'
        alt='Hostinger Horizons'
        width={300}
        height={100}
        className="object-contain" // Assuming it might need this since it was likely just an img before
      />
    </div>
  );
};

export default HeroImage;