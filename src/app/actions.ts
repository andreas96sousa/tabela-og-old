
'use server';

import fs from 'fs';
import path from 'path';

/**
 * @fileOverview Server Actions for the application.
 */

/**
 * Sets the admin UID in the .env file if it's not already set.
 * NOTE: This is a SIMPLIFIED approach for prototyping. In a real production
 * environment, environment variables should not be set dynamically like this
 * for security reasons.
 * @param uid The user ID to set as the admin.
 */
export async function setAdminUid(uid: string) {
  const envFilePath = path.resolve(process.cwd(), '.env');

  let envFileContent = '';
  try {
    if (fs.existsSync(envFilePath)) {
      envFileContent = fs.readFileSync(envFilePath, 'utf8');
    }
  } catch (error) {
    // .env file might not exist, which is fine. We'll create it.
    console.log('.env file not found, will create a new one.');
  }

  const adminKey = 'NEXT_PUBLIC_ADMIN_UID';
  const adminLine = `${adminKey}=`;

  // Only write the admin UID if it's not already present in the file.
  // This ensures only the first user to sign up becomes the admin.
  if (!envFileContent.includes(adminLine)) {
    // Append a newline if the file is not empty and doesn't end with one.
    if (envFileContent.length > 0 && !envFileContent.endsWith('\n')) {
      envFileContent += '\n';
    }
    const newContent = `${envFileContent}${adminLine}${uid}\n`;
    fs.writeFileSync(envFilePath, newContent);
    console.log(`Admin UID set in ${envFilePath}`);
  } else {
    console.log('Admin UID is already set.');
  }
}
