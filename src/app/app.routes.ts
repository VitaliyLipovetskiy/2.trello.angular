import { Routes } from '@angular/router';
import { BoardResolver } from '@app/features/home/resolvers/board-resolver';
import { BoardsResolver } from '@app/features/home/resolvers/boards-resolver';
import { Home } from '@app/features/home/components/home/home';
import { Board } from '@app/features/home/components/board/board';
import { CardModal } from '@app/features/home/components/card-modal/card-modal';
import { SignIn } from '@app/features/home/components/auth/sign-in';
import { SignUp } from '@app/features/home/components/auth/sign-up';
import { authGuard } from '@app/core/guards/auth.guard';
import { guestGuard } from '@app/core/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    canActivate: [authGuard],
    resolve: {
      boards: BoardsResolver,
    },
  },
  {
    path: 'board/:boardId',
    component: Board,
    canActivate: [authGuard],
    resolve: {
      board: BoardResolver,
    },
    children: [
      {
        path: 'card/:cardId',
        component: CardModal,
      },
    ],
  },
  {
    path: 'signin',
    component: SignIn,
    canActivate: [guestGuard],
  },
  {
    path: 'signup',
    component: SignUp,
    canActivate: [guestGuard],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
