import Image from 'next/image'
import React from "react";
import Frame from './[storeid]/components/frame';
import Login from './auth/login-email/page';

export default function Home(props) {
    return (
        <React.Fragment>
            <Login/>
        </React.Fragment>
    )
}
