import createHttpError from 'http-errors';
import { User } from '../models/user.js';
import bcrypt from 'bcrypt';
import { createSession, setSessionCookies } from '../services/auth.js';
import { Session } from '../models/session.js';

export const registerUser = async (req, res) => {
  const { email, password } = req.body;

  const userExists = await User.findOne({ email: email });
  if (userExists) {
    createHttpError(404, 'Email in use');
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    email,
    password: hashedPassword,
  });

  const session = await createSession(newUser._id);

  await setSessionCookies(res, session);

  res.status(201).json(newUser);
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email });
  if (!user) {
    createHttpError(404, 'Invalid credentials');
  }
  const isValidPassword = await bcrypt.compare(password, user.password);

  if(!isValidPassword){
     createHttpError(404, 'Invalid credentials');
  }

  await Session.deleteOne({userId: user._id});

  const session = await createSession(user._id);

  await setSessionCookies(res, session);

  res.status(200).json(user);
};
